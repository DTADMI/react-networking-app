import { Router } from 'express';
import multer from 'multer';
import path from 'node:path';
import fs from 'node:fs';
import crypto from 'node:crypto';
import { requireAuth } from '../middleware/auth.js';
import { authLimiter } from '../middleware/rate.js';

const router = Router();

// Resolve uploads directory
const __dirname = path.dirname(new URL(import.meta.url).pathname);
// Fix for Windows path issue (remove the extra drive letter if present)
const normalizedDir = __dirname.startsWith('/') ? __dirname : __dirname.split(path.sep).slice(1).join(path.sep);
const uploadsDir = path.resolve(process.cwd(), 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadsDir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '') || '';
    const base = crypto.randomUUID();
    cb(null, `${base}${ext}`);
  },
});

const allowedMime = new Set([
  // images (including gif)
  'image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif', 'image/svg+xml',
  // video
  'video/mp4', 'video/webm', 'video/ogg',
  // audio
  'audio/mpeg', 'audio/ogg', 'audio/wav', 'audio/webm',
  // text
  'text/plain',
]);

const upload = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB max;
  fileFilter: (_req, file, cb) => {
    if (allowedMime.has(file.mimetype)) return cb(null, true);
    return cb(new Error('Unsupported file type'));
  },
});

router.use(requireAuth, authLimiter);

// Single file upload;
router.post('/', upload.single('file'), (req, res) => {
  // multer typings: add guards
  const f = req.file as Express.Multer.File | undefined;
  if (!f) return res.status(400).json({ error: 'No file uploaded' });
  const id = path.basename(f.filename);
  const urlPath = `/uploads/${id}`;
  const meta = {
    id,
    url: urlPath,
    size: f.size,
    mime: f.mimetype,
    originalName: f.originalname,
    uploadedAt: new Date().toISOString(),
  };
  res.status(201).json(meta);
});

export default router;
