import { Router } from 'express';
import { z } from 'zod';
import { validateBody } from '../middleware/validate.js';
import { requireAuth } from '../middleware/auth.js';
import { authLimiter } from "../middleware/rate.js";
import { sendMessage, listMessages, sendVideoMessage, listVideoMessages } from '../services/messages.service.js';
import { requireSubscription } from '../middleware/subscription.js';
import { db } from '../firebase.js';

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

// Video messaging (subscriber-only)
const videoSchema = z.object({
    mediaUrl: z.string().url(),
    thumbnailUrl: z.string().url().optional().nullable(),
    durationSec: z.number().positive().max(60 * 60).optional().nullable(),
    size: z.number().positive().max(1024 * 1024 * 1024).optional().nullable(),
    nsfw: z.boolean().optional().nullable().default(false),
    consent: z.boolean().default(false),
});

router.post('/:roomId/messages/video', requireSubscription, validateBody(videoSchema), async (req, res) => {
    if (!req.body.consent) return res.status(400).json({ error: 'Consent required to send video' });
    const msg = await sendVideoMessage(req.params.roomId ?? '', req.user!.uid, req.body);
    res.status(201).json(msg);
});

router.get('/:roomId/messages/video', requireSubscription, async (req, res) => {
    const { items } = await listVideoMessages(req.params.roomId ?? '', 50);
    // Load preferences from user profile
    const doc = await db.collection('users').doc(req.user!.uid).get();
    const pref = (doc.data()?.preferences as any) || { contentMode: 'sfw', autoBlurNSFW: true };
    const sfw = pref?.contentMode === 'sfw';
    const sanitized = items.map((it: any) => {
        if (sfw && it?.nsfw) {
            const { mediaUrl, thumbnailUrl, ...rest } = it;
            return { ...rest, thumbnailUrl: thumbnailUrl ?? null, redacted: true };
        }
        return it;
    });
    res.json({ items: sanitized });
});

export default router;