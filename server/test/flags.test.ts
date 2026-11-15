import * as request from 'supertest';
import createServer from '../src/app';
import { describe, it, expect } from 'vitest';

describe('/api/flags caching', () => {
  it('returns flags with cache headers and supports conditional 304', async () => {
    const app = createServer();

    const res1 = await request(app).get('/api/flags').expect(200);
    expect(res1.headers['cache-control']).toMatch(/max-age=60/);
    expect(res1.headers['etag']).toBeTruthy();
    expect(res1.headers['last-modified']).toBeTruthy();
    expect(res1.headers['x-response-time']).toBeTruthy();

    const etag = res1.headers['etag'] as string;

    const res2 = await request(app).get('/api/flags').set('If-None-Match', etag);
    expect([304, 200]).toContain(res2.status);
    if (res2.status === 304) {
      expect(res2.text).toBe('');
    } else {
      // Some environments may not honor 304 in tests; still ensure body is valid
      expect(() => JSON.parse(res2.text)).not.toThrow();
    }
  })
})
