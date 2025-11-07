import { Router } from 'express';
import { z } from 'zod';
import { validateBody } from '../middleware/validate.js';
import { requireAuth } from '../middleware/auth.js';
import { authLimiter } from "../middleware/rate.js";
import { sendMessage, listMessages } from '../services/messages.service.js';

const router = Router();
router.use(requireAuth, authLimiter);

router.post('/:roomId/messages', validateBody(z.object({ content: z.string().min(1).max(4000) })), async (req, res) => {
    const msg = await sendMessage(req.params.roomId ?? '', req.user!.uid, req.body.content);
    res.status(201).json(msg);
});

router.get('/:roomId/messages', async (req, res) => {
    const { items } = await listMessages(req.params.roomId ?? '', 50);
    res.json({ items });
});

export default router;