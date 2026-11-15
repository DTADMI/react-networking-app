import type { Request, Response, NextFunction } from 'express';

// Lightweight response time header without extra deps
// Wraps res.end to set header just before the response is sent
export function responseTimeHeader() {
  return (_req: Request, res: Response, next: NextFunction) => {
    const start = process.hrtime.bigint();

    const originalEnd = res.end.bind(res) as (
      chunk?: string | Uint8Array,
      encoding?: BufferEncoding,
      cb?: () => void
    ) => Response;

    // Assign a wrapper with proper types
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (res as any).end = (
      chunk?: string | Uint8Array,
      encoding?: BufferEncoding,
      cb?: () => void
    ) => {
      try {
        const durationMs = Number(process.hrtime.bigint() - start) / 1_000_000;
        res.setHeader('X-Response-Time', `${durationMs.toFixed(2)}ms`);
      } catch {
        // ignore header errors
      }
      return originalEnd(chunk, encoding, cb);
    };

    next();
  };
}
