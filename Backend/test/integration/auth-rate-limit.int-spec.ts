import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from '@jest/globals';
import { createTestApp } from '../support/create-test-app.js';

const CSRF = { 'X-Requested-With': 'fetch' };
const LIMIT = 3;

describe('auth endpoint rate limits', () => {
  let app: INestApplication;

  beforeEach(async () => {
    app = await createTestApp({ environment: { LOGIN_RATE_LIMIT_ATTEMPTS: String(LIMIT) } });
  });

  afterEach(async () => {
    await app.close();
  });

  const post = (path: string, body: object) =>
    request(app.getHttpServer()).post(`/api/v1/auth/${path}`).set(CSRF).send(body);

  const bodies: Record<string, object> = {
    login: { identifier: '0200000000', password: 'whatever password' },
    verify: { pendingToken: 'nope', code: '123456' },
    'resend-code': { pendingToken: 'nope' },
  };

  it.each(Object.keys(bodies))('answers 429 rate_limited past the limit on %s', async (path) => {
    for (let attempt = 0; attempt < LIMIT; attempt += 1) {
      await post(path, bodies[path]).expect(401);
    }
    const limited = await post(path, bodies[path]).expect(429);
    expect(limited.body).toMatchObject({ code: 'rate_limited' });
  });

  it('keeps a separate counter for each endpoint', async () => {
    for (let attempt = 0; attempt <= LIMIT; attempt += 1) {
      await post('login', bodies.login);
    }
    await post('verify', bodies.verify).expect(401);
    await post('resend-code', bodies['resend-code']).expect(401);
  });

  it('answers 429 rate_limited past the limit on forgot and reset', async () => {
    for (let attempt = 0; attempt < LIMIT; attempt += 1) {
      await post('forgot', { identifier: `02000000${attempt}0` }).expect(202);
    }
    const limited = await post('forgot', { identifier: '0200000099' }).expect(429);
    expect(limited.body).toMatchObject({ code: 'rate_limited' });
    for (let attempt = 0; attempt < LIMIT; attempt += 1) {
      await post('reset', { identifier: '0200000000', code: '123456', newPassword: 'x' }).expect(
        401,
      );
    }
    await post('reset', { identifier: '0200000000', code: '123456', newPassword: 'x' }).expect(429);
  });
});
