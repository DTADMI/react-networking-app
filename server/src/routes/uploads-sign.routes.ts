import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { authLimiter } from '../middleware/rate.js';
import { z } from 'zod';
import { validateBody } from '../middleware/validate.js';
import { Storage } from '@google-cloud/storage';
import crypto from 'node:crypto';
import path from 'node:path';

const router = Router();
router.use(requireAuth, authLimiter);

const bodySchema = z.object({
  contentType: z.string().min(3),
  size: z.number().int().positive().max(50 * 1024 * 1024).optional(), // 50MB max;
  ext: z.string().optional(),
});

const allowedMime = new Set<string>([
  'image/jpeg','image/png','image/webp','image/gif','image/avif','image/svg+xml',
  'video/mp4','video/webm','video/ogg',
  'audio/mpeg','audio/ogg','audio/wav','audio/webm',
  'text/plain',
]);

const storage = new Storage();

function yyyymm(d = new Date()): string {
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  return `${y}${m}`;
}

router.post('/sign', validateBody(bodySchema), async (req, res) => {
  const bucketName = process.env.GCS_BUCKET;
  const projectId = process.env.GCP_PROJECT_ID;
  const prefix = process.env.GCS_UPLOAD_PREFIX || 'uploads/';

  if (!bucketName) {
    return res.status(500).json({ error: 'GCS_BUCKET is not configured' });
  }

  const { contentType, size, ext } = req.body as z.infer<typeof bodySchema>;

  if (!allowedMime.has(contentType)) {
    return res.status(415).json({ error: 'Unsupported content type' });
  }

  const uid = req.user!.uid;
  const keyUuid = crypto.randomUUID();
  const safeExt = typeof ext === 'string' && ext.startsWith('.') ? ext : '';
  const objectKey = path.posix.join(prefix, 'user', uid, yyyymm(), `${keyUuid}${safeExt}`);

  const bucket = storage.bucket(bucketName);
  const file = bucket.file(objectKey);

  const expires = Date.now() + 10 * 60 * 1000; // 10 minutes;

  const [url] = await file.getSignedUrl({
    action: 'write',
    version: 'v4',
    expires,
    contentType,
  });

  // Public URL: if bucket is public or served via CDN; otherwise you might proxy or use signed GETs;
  const publicUrl = `https://storage.googleapis.com/${bucketName}/${objectKey}`;

  res.status(200).json({
    putUrl: url,
    objectKey,
    headers: { 'Content-Type': contentType },
    publicUrl,
    expiresAt: new Date(expires).toISOString(),
    maxBytes: size ?? undefined,
  });
});

export default router;