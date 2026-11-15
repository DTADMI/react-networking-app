import crypto from 'node:crypto';
import type { Request, Response } from 'express';

export type CacheOptions = {
  cacheControl?: string;
  lastModified?: Date | string;
};

export function computeEtag(body: string | object): string {
  const src = typeof body === 'string' ? body : JSON.stringify(body);
  const hash = crypto.createHash('sha1').update(src).digest('hex');
  return `W/"${hash}"`;
}

export function sendConditionalJson(req: Request, res: Response, body: unknown, opts: CacheOptions = {}) {
  const payload = typeof body === 'string' ? body : JSON.stringify(body);
  const etag = computeEtag(payload);
  const lastMod = opts.lastModified ? new Date(opts.lastModified) : new Date();

  res.setHeader('ETag', etag);
  res.setHeader('Last-Modified', lastMod.toUTCString());
  if (opts.cacheControl) res.setHeader('Cache-Control', opts.cacheControl);

  const inm = req.headers['if-none-match'];
  const ims = req.headers['if-modified-since'];
  const notModifiedByEtag = typeof inm === 'string' && inm === etag;
  const notModifiedByTime = typeof ims === 'string' && new Date(ims).getTime() >= lastMod.getTime();

  if (notModifiedByEtag || notModifiedByTime) {
    return res.status(304).end();
  }

  res.type('application/json').send(payload);
}
