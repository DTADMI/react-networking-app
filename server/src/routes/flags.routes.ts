import { Router } from 'express';
import crypto from 'node:crypto';
import { getFlags } from '../flags.js';

const router = Router();

// Compute a stable ETag/Last-Modified for the lifetime of the process
const firstLoad = new Date();
let cachedJson = JSON.stringify(getFlags());
let etag = 'W/"' + crypto.createHash('sha1').update(cachedJson).digest('hex') + '"';

router.get('/', (_req, res) => {
  // Refresh cache in case env-based flags were changed between requests in dev
  const current = getFlags();
  const body = JSON.stringify(current);
  if (body !== cachedJson) {
    cachedJson = body;
    etag = 'W/"' + crypto.createHash('sha1').update(cachedJson).digest('hex') + '"';
  }

  res.setHeader('Cache-Control', 'private, max-age=60');
  res.setHeader('ETag', etag);
  res.setHeader('Last-Modified', firstLoad.toUTCString());

  const inm = _req.headers['if-none-match'];
  const ims = _req.headers['if-modified-since'];
  const notModifiedByEtag = typeof inm === 'string' && inm === etag;
  const notModifiedByTime = typeof ims === 'string' && new Date(ims).getTime() >= firstLoad.getTime();

  if (notModifiedByEtag || notModifiedByTime) {
    return res.status(304).end();
  }

  res.type('application/json').send(cachedJson);
});

export default router;
