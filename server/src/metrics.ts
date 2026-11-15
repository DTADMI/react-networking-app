import client from 'prom-client';

// Register default metrics once per process
const register = new client.Registry();
client.collectDefaultMetrics({ register, prefix: 'app_' });

// HTTP metrics
export const httpRequestCounter = new client.Counter({
  name: 'app_http_requests_total',
  help: 'Total number of HTTP requests',
  labelNames: ['method', 'route', 'status'] as const,
  registers: [register],
});

export const httpRequestDurationMs = new client.Histogram({
  name: 'app_http_request_duration_ms',
  help: 'Duration of HTTP requests in ms',
  labelNames: ['method', 'route', 'status'] as const,
  buckets: [5, 10, 25, 50, 100, 250, 500, 1000, 2500, 5000],
  registers: [register],
});

import type { Request, Response, NextFunction } from 'express';

export function metricsMiddleware() {
  return async (req: Request, res: Response, next: NextFunction) => {
    const start = performance.now();
    res.on('finish', () => {
      const r = req as Request & { route?: { path?: string }, path?: string };
      const route = r.route?.path || r.path || 'unknown';
      const status = String(res.statusCode);
      const method = req.method || 'GET';
      httpRequestCounter.labels(method, route, status).inc();
      httpRequestDurationMs.labels(method, route, status).observe(performance.now() - start);
    });
    next();
  };
}

export async function metricsHandler(_req: Request, res: Response) {
  res.setHeader('Content-Type', register.contentType);
  res.end(await register.metrics());
}
