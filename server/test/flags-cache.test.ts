import * as request from 'supertest'
import createServer from '../src/app'
import { describe, it, expect } from 'vitest'

describe('GET /api/flags caching', () => {
  it('returns ETag/Last-Modified and 304 on conditional request', async () => {
    const app = createServer()

    const first = await request(app).get('/api/flags')
    expect(first.status).toBe(200)
    const etag = first.headers['etag']
    const lastMod = first.headers['last-modified']
    expect(etag).toBeTruthy()
    expect(lastMod).toBeTruthy()
    expect(first.headers['cache-control']).toBeTruthy()
    expect(first.headers['x-response-time']).toBeTruthy()

    const second = await request(app)
      .get('/api/flags')
      .set('If-None-Match', etag)
      .set('If-Modified-Since', lastMod)

    expect(second.status).toBe(304)
    expect(second.text).toBe('')
  })
})
