import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../middleware/auth.js';
import { authLimiter } from '../middleware/rate.js';
import { db } from '../firebase.js';
import { validateBody } from '../middleware/validate.js';

const router = Router();
router.use(requireAuth, authLimiter);

const reportSchema = z.object({
  roomId: z.string().min(1),
  messageId: z.string().min(1),
  reason: z.enum(['spam','harassment','illegal','non-consensual','csam','copyright','other']),
  notes: z.string().max(1000).optional().nullable(),
  consentViolation: z.boolean().optional().default(false),
});

router.post('/', validateBody(reportSchema), async (req, res) => {
  const data = req.body as z.infer<typeof reportSchema>;
  const ref = db.collection('reports').doc();
  const payload = {
    ...data,
    reporterId: req.user!.uid,
    status: 'open' as const,
    createdAt: new Date(),
  };
  await ref.set(payload);
  res.status(201).json({ id: ref.id, ...payload });
});

export default router;
