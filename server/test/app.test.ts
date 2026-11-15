import * as request from 'supertest';
import createServer from '../src/app';
import { describe, it, expect } from 'vitest';

describe('health endpoints', () => {
  it('GET /healthz should return 200 ok', async () => {
    const app = createServer();
    const res = await request(app).get('/healthz');
    expect(res.status).toBe(200);
    expect(res.text).toBe('ok');
  })
})
