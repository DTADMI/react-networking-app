import type { Response, Request } from 'express';
import { nanoid } from 'nanoid';
import { redis } from '../redis.js';
import { config } from '../config.js';
import { setSessionCookie, signSession, type AuthUser } from '../middleware/auth.js';

const REFRESH_TTL_SEC = 60 * 60 * 24 * 14; // 14 days

type User = {
    uid: string;
    email: string;
    name: string;
    picture?: string;
}

function sameSite() {
    return config.isProd && !config.frontendOrigin.includes('localhost') ? 'none' : 'lax';
}

export async function issueLoginTokens(res: Response, user: AuthUser) {
    // Access token
    setSessionCookie(res, user, 60 * 60 * 1000);

    // Refresh token
    const token = nanoid(48);
    if (redis) {
        await redis.setex(`refresh:${token}`, REFRESH_TTL_SEC, JSON.stringify({ uid: user.uid }));
    }
    res.cookie(config.refreshCookieName, token, {
        httpOnly: true,
        sameSite: sameSite() as any,
        secure: config.cookieSecure,
        path: '/',
        maxAge: REFRESH_TTL_SEC * 1000,
    });
}

export async function refreshAccessToken(req: Request, res: Response) {
    const token = req.cookies?.[config.refreshCookieName];
    if (!token) return res.status(401).send('No refresh token');
    if (!redis) return res.status(500).send('Refresh store unavailable');
    const raw = await redis.get(`refresh:${token}`);
    if (!raw) return res.status(401).send('Invalid refresh token');
    const data = JSON.parse(raw) as { uid: string };

    // Rotate refresh: delete old
    await redis.del(`refresh:${token}`);
    const newToken = nanoid(48);
    await redis.setex(`refresh:${newToken}`, REFRESH_TTL_SEC, JSON.stringify({ uid: data.uid }));
    res.cookie(config.refreshCookieName, newToken, {
        httpOnly: true,
        sameSite: sameSite() as any,
        secure: config.cookieSecure,
        path: '/',
        maxAge: REFRESH_TTL_SEC * 1000,
    });

    // Issue new access token
    const userSnap = await (await import('../services/users.service.js')).getUser(data.uid);
    if (!userSnap) return res.status(401).send('User not found');
    const access = signSession({ uid: data.uid, email: userSnap.email, name: userSnap.name, picture: userSnap.picture }, '1h');
    res.cookie(config.cookieName, access, {
        httpOnly: true, sameSite: sameSite() as any, secure: config.cookieSecure, path: '/', maxAge: 60 * 60 * 1000,
    });
    res.json({ ok: true });
}

export async function revokeRefreshTokenFromCookie(res: Response) {
    // Best-effort: delete known token if we have access to req in caller; otherwise clear cookie only
    res.clearCookie(config.refreshCookieName, { httpOnly: true, sameSite: sameSite() as any, secure: config.cookieSecure, path: '/' });
}