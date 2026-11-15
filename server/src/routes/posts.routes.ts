import { Router } from 'express';
import { z } from 'zod';
import { validateBody } from '../middleware/validate.js';
import { requireAuth } from '../middleware/auth.js';
import { authLimiter } from '../middleware/rate.js';
import { cache } from '../middleware/cache.js';
import { createPost, getUserFeed, getPostById, likePost, unlikePost, addComment, listComments, likeComment, unlikeComment } from '../services/posts.service.js';
import { sendConditionalJson } from '../utils/httpCache.js';

const router = Router();
router.use(requireAuth, authLimiter);

// Feed
router.get('/feed', cache((req) => `feed:${req.user!.uid}`, 15), async (req, res) => {
    const { items } = await getUserFeed(req.user!.uid, 20);
    const body = { items };
    // Short private cache; client will revalidate via ETag/Last-Modified
    sendConditionalJson(req, res, body, { cacheControl: 'private, max-age=15' });
});

// Create post
router.post('/', validateBody(z.object({ content: z.string().min(1).max(5000), media: z.array(z.string()).optional() })), async (req, res) => {
    const { content, media = [] } = req.body;
    const post = await createPost(req.user!.uid, content, media);
    res.status(201).json(post);
});

// Post detail
router.get('/:id', async (req, res) => {
    const post = await getPostById(req.params.id);
    if (!post) {
        return res.status(404).send('Not found');
    }
    sendConditionalJson(req, res, post, { cacheControl: 'private, max-age=30' });
});

// Post like/unlike
router.post('/:id/like', async (req, res) => {
    await likePost(req.user!.uid, req.params.id);
    res.status(204).end();
});
router.delete('/:id/like', async (req, res) => {
    await unlikePost(req.user!.uid, req.params.id);
    res.status(204).end();
});

// Comments
router.get('/:id/comments', async (req, res) => {
    const { items } = await listComments(req.params.id, 20);
    sendConditionalJson(req, res, { items }, { cacheControl: 'private, max-age=15' });
});
router.post('/:id/comments', validateBody(z.object({ content: z.string().min(1).max(2000) })), async (req, res) => {
    const c = await addComment(req.user!.uid, req.params.id, req.body.content);
    res.status(201).json(c);
});

// Comment like/unlike
router.post('/comments/:commentId/like', async (req, res) => {
    await likeComment(req.user!.uid, req.params.commentId);
    res.status(204).end();
});
router.delete('/comments/:commentId/like', async (req, res) => {
    await unlikeComment(req.user!.uid, req.params.commentId);
    res.status(204).end();
});

export default router;