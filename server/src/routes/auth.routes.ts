import { Router } from 'express';
import { OAuth2Client, UserRefreshClient } from 'google-auth-library';

import { config } from '../config';
import { setSessionCookie, clearSessionCookie, verifyToken } from '../middleware/auth';
import { upsertUser } from '../services/users.service';
import {refreshAccessToken} from "../tokens/refresh";

const router = Router();
const googleClient = new OAuth2Client(config.google.clientId, config.google.clientSecret, 'postmessage');

router.post('/auth/google', async (req, res) => {
    const { idToken } = req.body || {};
    if (!idToken) {
        return res.status(400).send('Missing idToken');
    }
    const ticket = await googleClient.verifyIdToken({ idToken, audience: config.google.clientId });
    const payload = ticket.getPayload();
    if (!payload) {
        return res.status(401).send('Invalid Google token');
    }
    const user = { uid: payload.sub || '', email: payload.email || null, name: payload.name || null, picture: payload.picture || null };
    await upsertUser(user);
    setSessionCookie(res, user);
    res.status(200).json({ ok: true });
});

router.post('/auth/google/code', async (req, res) => {
    const { code } = req.body || {};
    if (!code) {
        console.error('/auth/google/code : code is missing');
        return res.status(400).send('Missing code');
    }
    const { tokens } = await googleClient.getToken(code);
    if (!tokens.id_token) {
        console.error("/auth/google/code : id token missing : invalid token");
        return res.status(401).send('Invalid token');
    }
    const ticket = await googleClient.verifyIdToken({ idToken: tokens.id_token, audience: config.google.clientId });
    const payload = ticket.getPayload();
    if (!payload) {
        console.error("/auth/google/code : payload missing : invalid google token");
        return res.status(401).send('Invalid Google token');
    }
    const user = { uid: payload.sub || '', email: payload.email || null, name: payload.name || null, picture: payload.picture || null };
    try {
        await upsertUser(user);
    } catch (e) {
        console.error("User upsert impossible", e);
    }
    setSessionCookie(res, user);
    res.status(200).json({ ok: true });
});

router.post('/auth/google/refresh-token', async (req, res) => {
    try {
        const { refreshToken } = req.body || {};
        if (!refreshToken) {
            return res.status(400).send('Missing refreshToken');
        }
        const user = new UserRefreshClient(config.google.clientId, config.google.clientSecret, refreshToken);
        const { credentials } = await user.refreshAccessToken();
        res.status(200).json(credentials);
    } catch (e) {
        console.error(e);
        res.status(401).send('Invalid Google token');
    }
});

// GET /api/auth/me — check session
router.get('/auth/me', (req, res) => {
    try {
        const token = req.cookies?.[config.cookieName];
        if (!token) {
            return res.status(401).send('Not authenticated');
        }
        const data = verifyToken(token) as { uid: string; email: string; name: string; picture: string };
        res.json({ userId: data.uid, email: data.email, name: data.name, picture: data.picture });
    } catch {
        res.status(401).send('Invalid session');
    }
});

router.post('/auth/logout', (req, res) => { clearSessionCookie(res); res.status(204).end(); });

router.post('/auth/refresh', refreshAccessToken);

export default router;