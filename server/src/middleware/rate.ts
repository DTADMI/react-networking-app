import { rateLimit, ipKeyGenerator } from 'express-rate-limit';

export const ipLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 120,
    keyGenerator: (req, _res) => {
        if (req.headers['x-api-key']) {
            return req.headers['x-api-key'];
        }
        return (req as any).user?.uid ?? ipKeyGenerator(req.ip as string);
    },
    standardHeaders: true,
    legacyHeaders: false,
});

export const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 300,
    //keyGenerator: (req) => (req as any).user?.uid || req.ip,
    keyGenerator: (req, _res) => (req as any).user?.uid ?? ipKeyGenerator(req.ip as string),
    standardHeaders: true,
    legacyHeaders: false,
});