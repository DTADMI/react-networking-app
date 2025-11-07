import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { authLimiter } from "../middleware/rate.js";
import { getUser } from '../services/users.service.js';

const router = Router();
router.use(requireAuth, authLimiter);

router.get('/me', async (req, res) => {
    res.json({ user: req.user });
});

router.get('/:uid', async (req, res) => {
    const user = await getUser(req.params.uid ?? '');
    if (!user) return res.status(404).send('Not found');
    res.json(user);
});

export default router;