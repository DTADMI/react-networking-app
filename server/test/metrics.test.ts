import * as request from 'supertest'
import createServer from '../src/app'
import { describe, it, expect } from 'vitest'

describe('metrics endpoint', () => {
  it('GET /metrics should return 200 and text/plain', async () => {
    const app = createServer()
    const res = await request(app).get('/metrics')
    expect(res.status).toBe(200)
    expect(res.headers['content-type']).toContain('text/plain')
    expect(res.text).toContain('# HELP')
  })
})
