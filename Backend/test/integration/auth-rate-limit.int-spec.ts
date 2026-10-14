import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from '@jest/globals';
import { createTestApp } from '../support/create-test-app.js';

const CSRF = { 'X-Requested-With': 'fetch' };

describe('auth endpoint rate limits', () => {
  let app: INestApplication;

  beforeAll(async () => {
    app = await createTestApp({ environment: { LOGIN_RATE_LIMIT_ATTEMPTS: '3' } });
  });

  afterAll(async () => {
    await app.close();
  });

  const login = () =>
    request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .set(CSRF)
      .send({ identifier: '0200000000', password: 'whatever password' });

  it('answers 429 with the error envelope after the limit, per endpoint', async () => {
    for (let attempt = 0; attempt < 3; attempt += 1) {
      await login().expect(401);
    }
    const limited = await login().expect(429);
    expect(limited.body).toMatchObject({ code: 'rate_limited' });
    const otherEndpoint = await request(app.getHttpServer())
      .post('/api/v1/auth/verify')
      .set(CSRF)
      .send({ pendingToken: 'nope', code: '123456' });
    expect(otherEndpoint.status).toBe(401);
  });
});
