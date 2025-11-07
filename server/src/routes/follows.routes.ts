import { Router } from 'express';
import { z } from 'zod';
import { validateBody } from '../middleware/validate.js';
import { requireAuth } from '../middleware/auth.js';
import { authLimiter } from "../middleware/rate.js";
import { follow, unfollow } from '../services/follows.service.js';

const router = Router();
router.use(requireAuth, authLimiter);

router.post('/follow', validateBody(z.object({ userId: z.string().min(1) })), async (req, res) => {
    await follow(req.user!.uid, req.body.userId);
    res.status(204).end();
});

router.post('/unfollow', validateBody(z.object({ userId: z.string().min(1) })), async (req, res) => {
    await unfollow(req.user!.uid, req.body.userId);
    res.status(204).end();
});

export default router;