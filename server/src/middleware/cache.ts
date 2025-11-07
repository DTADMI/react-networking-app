import { redis } from '../redis.js';
import type { Request, Response, NextFunction } from 'express';

export function cache(keyBuilder: (req: Request) => string, ttlSeconds = 60) {
    return async (req: Request, res: Response, next: NextFunction) => {
        try {
            // Skip caching if redis is not configured or not connected
            if (!redis?.options?.host) return next();
            
            const key = keyBuilder(req);
            const cached = await redis?.get(key);
            
            if (cached) {
                return res.type('application/json').send(cached);
            }
            
            const send = res.send.bind(res);
            res.send = (body: any) => {
                if (res.statusCode === 200 && typeof body === 'string') {
                    // Safe to call setex here since we already checked redis is not null
                    redis?.setex(key, ttlSeconds, body).catch(console.error);
                }
                return send(body);
            };
            
            next();
        } catch (error) {
            console.error('Cache middleware error:', error);
            next();
        }
    };
}