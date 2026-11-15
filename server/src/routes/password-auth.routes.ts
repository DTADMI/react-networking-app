import { Router } from 'express';
import { z } from 'zod';
import { db } from '../firebase.js';
import { nanoid } from 'nanoid';
import { hashPassword, comparePassword } from '../utils/hash.js';
import { sendEmail } from '../utils/mailer.js';
import { config } from '../config.js';
import { setSessionCookie, clearSessionCookie } from '../middleware/auth.js';

const router = Router();

const RegisterSchema = z.object({
    email: z.string().email(),
    password: z.string().min(8).max(200),
    name: z.string().min(1).max(100),
});

const LoginSchema = z.object({
    email: z.string().email(),
    password: z.string().min(8).max(200),
});

router.post('/auth/register', async (req, res) => {
    const parsed = RegisterSchema.safeParse(req.body);
    if (!parsed.success) {
        return res.status(400).json({ errors: parsed.error.flatten() });
    }
    const { email, password, name } = parsed.data;

    // Normalize email
    const normEmail = email.trim().toLowerCase();

    // Check if exists
    const q = await db.collection('users').where('email', '==', normEmail).limit(1).get();
    if (!q.empty) {
        return res.status(409).send('Email already registered');
    }

    // Create user doc with password hash
    const uid = nanoid(21);
    const passwordHash = await hashPassword(password);
    await db.collection('users').doc(uid).set({
        email: normEmail,
        name,
        provider: 'password',
        emailVerified: false,
        passwordHash,
        createdAt: new Date(),
    });

    // Create email verification token
    const token = nanoid(32);
    const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24); // 24h
    await db.collection('emailVerifications').doc(token).set({ uid, email: normEmail, createdAt: new Date(), expiresAt, used: false });

    const verifyUrl = `${config.email.verificationBaseUrl}?token=${encodeURIComponent(token)}`;
    await sendEmail(normEmail, 'Verify your email', `<p>Welcome, ${name}!</p><p>Click to verify: <a href="${verifyUrl}">Verify Email</a></p>`);

    res.status(201).json({ ok: true });
});

router.post('/auth/login', async (req, res) => {
    try {
        const parsed = LoginSchema.safeParse(req.body);
        if (!parsed.success) {
            return res.status(400).json({ 
                success: false,
                error: 'Validation error',
                details: parsed.error.flatten() 
            });
        }
        
        const { email, password } = parsed.data;
        const normEmail = email.trim().toLowerCase();

        const q = await db.collection('users').where('email', '==', normEmail).limit(1).get();
        if (q.empty) {
            return res.status(401).json({ 
                success: false, 
                error: 'Invalid email or password' 
            });
        }
        
        const doc = q.docs[0];
        if (!doc) {
            return res.status(401).json({ 
                success: false, 
                error: 'Invalid email or password' 
            });
        }
        
        const user = { uid: doc.id, ...(doc.data() as any) };
        
        if (user.provider !== 'password' || !user.passwordHash) {
            return res.status(400).json({ 
                success: false, 
                error: 'Please use Google login for this account' 
            });
        }
        
        const ok = await comparePassword(password, user.passwordHash);
        if (!ok) {
            return res.status(401).json({ 
                success: false, 
                error: 'Invalid email or password' 
            });
        }
        
        if (!user.emailVerified) {
            return res.status(403).json({ 
                success: false, 
                error: 'Email not verified. Please check your email for the verification link.' 
            });
        }

        // Issue session cookie (access token) and refresh token
        await issueLoginTokens(res, { 
            uid: user.uid, 
            email: user.email, 
            name: user.name, 
            picture: user.picture || null 
        });
        
        res.json({ 
            success: true,
            user: {
                uid: user.uid,
                email: user.email,
                name: user.name,
                picture: user.picture
            }
        });
        
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ 
            success: false, 
            error: 'An unexpected error occurred during login' 
        });
    }
});

router.get('/auth/verify-email', async (req, res) => {
    const token = String(req.query.token || '');
    if (!token) {
        return res.status(400).send('Missing token');
    }
    const ref = db.collection('emailVerifications').doc(token);
    const snap = await ref.get();
    if (!snap.exists) {
        return res.status(400).send('Invalid token');
    }
    const data = snap.data() as any;
    if (data.used) {
        return res.status(400).send('Token already used');
    }
    if (data.expiresAt?.toDate && data.expiresAt.toDate() < new Date()) {
        return res.status(400).send('Token expired');
    }

    await db.collection('users').doc(data.uid).set({ emailVerified: true }, { merge: true });
    await ref.set({ used: true }, { merge: true });

    // Optionally redirect to your frontend login page
    res.status(204).end();
});

router.post('/auth/logout', async (_req, res) => {
    await revokeRefreshTokenFromCookie(res); // see section 4 helper
    clearSessionCookie(res);
    res.status(204).end();
});

export default router;

// Helpers imported from section 4 (place in a shared module)
import { issueLoginTokens, revokeRefreshTokenFromCookie } from '../tokens/refresh.js';