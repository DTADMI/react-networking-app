import jwt from 'jsonwebtoken';
import type { Request, Response, NextFunction } from 'express';
import { config } from '../config.js';

export type AuthUser = {
    uid: string;
    email?: string | null;
    name?: string | null;
    picture?: string | null;
};

declare module 'express-serve-static-core' {
    interface Request { user?: AuthUser }
}

export function signSession(user: AuthUser, expiresIn = '1h') {
    return jwt.sign(user, config.jwtSecret, { expiresIn } as jwt.SignOptions);
}

export function setSessionCookie(res: Response, user: AuthUser, maxAgeMs = 3600_000) {
    const token = signSession(user);
    const sameSite = config.isProd && !config.frontendOrigin.includes('localhost') ? 'none' : 'lax';
    res.cookie(config.cookieName, token, {
        httpOnly: true,
        sameSite: sameSite as any,
        secure: config.cookieSecure,
        path: '/',
        maxAge: maxAgeMs || 3600_000,
    });
}

export function clearSessionCookie(res: Response) {
    const sameSite = config.isProd && !config.frontendOrigin.includes('localhost') ? 'none' : 'lax';
    res.clearCookie(config.cookieName, {
        httpOnly: true,
        sameSite: sameSite as any,
        secure: config.cookieSecure,
        path: '/',
    });
}

export function verifyToken(token: string) {
    return jwt.verify(token, config.jwtSecret) as AuthUser;
}

export function requireAuth(req: Request, res: Response, next: NextFunction) {
    try {
        const token = req.cookies?.[config.cookieName];
        if (!token) {
            console.warn('[AUTH] No cookie on request', { path: req.path, origin: req.headers.origin });
            return res.status(401).send('Not authenticated');
        }
        req.user = verifyToken(token);
        next();
    } catch(e) {
        console.warn('[AUTH] Invalid token', e);
        return res.status(401).send('Invalid session');
    }
}