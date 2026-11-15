import type { Request, Response, NextFunction } from 'express';
import { type ZodType } from 'zod';

export function validateBody<T>(zodType: ZodType<T>) {
    return (req: Request, res: Response, next: NextFunction) => {
        const parsed = zodType.safeParse(req.body);
        if (!parsed.success) {
            return res.status(400).json({ errors: parsed.error.flatten() });
        }
        req.body = parsed.data as any;
        next();
    };
}