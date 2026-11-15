import type { NextFunction, Request, Response } from 'express';
import { db } from '../firebase.js';

// Checks Firestore users/{uid}.subscribed === true
export async function requireSubscription(req: Request, res: Response, next: NextFunction) {
  try {
    const uid = req.user?.uid;
    if (!uid) {
      return res.status(401).send('Not authenticated');
    }
    const doc = await db.collection('users').doc(uid).get();
    const subscribed = !!doc.data()?.subscribed;
    if (!subscribed) {
      return res.status(402).json({ error: 'Subscription required' });
    }
    next();
  } catch (e) {
    console.error('[requireSubscription] failed', e);
    return res.status(500).json({ error: 'Subscription check failed' });
  }
}
