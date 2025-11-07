import { Router } from 'express';
import { z } from 'zod';
import { validateBody } from '../middleware/validate.js';
import { requireAuth } from '../middleware/auth.js';
import { authLimiter } from '../middleware/rate.js';
import { cache } from '../middleware/cache.js';
import { createPost, getUserFeed } from '../services/posts.service.js';

const router = Router();
router.use(requireAuth, authLimiter);

router.get('/feed', cache((req) => `feed:${req.user!.uid}`, 15), async (req, res) => {
    const { items } = await getUserFeed(req.user!.uid, 20);
    res.json({ items });
});

router.post('/', validateBody(z.object({ content: z.string().min(1).max(5000), media: z.array(z.string()).optional() })), async (req, res) => {
    const { content, media = [] } = req.body;
    const post = await createPost(req.user!.uid, content, media);
    res.status(201).json(post);
});

export default router;