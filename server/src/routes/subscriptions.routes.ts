import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { authLimiter } from '../middleware/rate.js';
import { db } from '../firebase.js';
import { z } from 'zod';
import { validateBody } from '../middleware/validate.js';

// Minimal subscription routes with a provider-agnostic mock checkout flow.
// This enables in-app subscription gating without coupling to a payment SDK.

const router = Router();
router.use(requireAuth, authLimiter);

// Read current user's subscription info
router.get('/me', async (req, res) => {
  const uid = req.user!.uid;
  const doc = await db.collection('users').doc(uid).get();
  const data = doc.data() || {};
  const subscribed = !!data.subscribed;
  const subscription = data.subscription || null;
  res.json({ subscribed, subscription });
});

const checkoutSchema = z.object({
  plan: z.enum(['weekly','monthly','yearly','life']),
});

// Begin a checkout session. For now, mock: immediately marks as subscribed.
router.post('/checkout', validateBody(checkoutSchema), async (req, res) => {
  const uid = req.user!.uid;
  const { plan } = req.body as z.infer<typeof checkoutSchema>;
  const now = new Date();
  const oneWeek = 7 * 24 * 60 * 60 * 1000;
  const oneMonth = 30 * 24 * 60 * 60 * 1000;
  const oneYear = 365 * 24 * 60 * 60 * 1000;
  const expiresAt = plan === 'life' ? null : new Date(now.getTime() + (plan === 'weekly' ? oneWeek : plan === 'monthly' ? oneMonth : oneYear));

  await db.collection('users').doc(uid).set({
    subscribed: true,
    subscription: {
      plan,
      status: 'active',
      provider: 'mock',
      startedAt: now.toISOString(),
      expiresAt: expiresAt ? expiresAt.toISOString() : null,
    }
  }, { merge: true });

  res.status(200).json({ ok: true, subscribed: true });
});

export default router;
