import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { authLimiter } from "../middleware/rate.js";
import { getUser } from '../services/users.service.js';
import { sendConditionalJson } from '../utils/httpCache.js';
import { db } from '../firebase.js';
import { z } from 'zod';
import { validateBody } from '../middleware/validate.js';

const router = Router();
router.use(requireAuth, authLimiter);

router.get('/me', async (req, res) => {
    res.json({ user: req.user });
});

// Content safety preferences: SFW/NSFW and blur
const prefsSchema = z.object({
    contentMode: z.enum(['sfw','nsfw']).default('sfw'),
    autoBlurNSFW: z.boolean().default(true),
});

router.get('/me/preferences', async (req, res) => {
    const doc = await db.collection('users').doc(req.user!.uid).get();
    const prefs = (doc.data()?.preferences as any) || { contentMode: 'sfw', autoBlurNSFW: true };
    res.json(prefs);
});

router.put('/me/preferences', validateBody(prefsSchema), async (req, res) => {
    await db.collection('users').doc(req.user!.uid).set({ preferences: req.body }, { merge: true });
    res.status(204).end();
});

router.get('/:uid', async (req, res) => {
    const user = await getUser(req.params.uid ?? '');
    if (!user) { return res.status(404).send('Not found'); }
    sendConditionalJson(req, res, user, { cacheControl: 'private, max-age=60' });
});

export default router;