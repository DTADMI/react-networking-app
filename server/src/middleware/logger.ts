import type { Request, Response, NextFunction } from 'express';

// Lightweight JSON logger using console.log to stdout for Cloud Run
// Emits one line per request on finish, including requestId correlation
export function requestLogger() {
  return (req: Request & { id?: string }, res: Response, next: NextFunction) => {
    const start = process.hrtime.bigint();
    const { method, originalUrl } = req;
    const reqId = req.id;

    res.on('finish', () => {
      const durationMs = Number(process.hrtime.bigint() - start) / 1_000_000;
      const entry = {
        severity: 'INFO' as const,
        msg: 'http_request',
        requestId: reqId,
        method,
        path: originalUrl,
        status: res.statusCode,
        contentLength: res.getHeader('content-length') || undefined,
        responseTimeMs: Number(durationMs.toFixed(2)),
        userAgent: req.headers['user-agent'],
        ip: req.ip,
      };
      try { console.log(JSON.stringify(entry)); } catch { /* ignore */ }
    });

    next();
  };
}
