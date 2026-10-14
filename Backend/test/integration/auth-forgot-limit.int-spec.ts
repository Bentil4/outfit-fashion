import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, it, expect } from '@jest/globals';
import { createTestApp } from '../support/create-test-app.js';

describe('forgot password per-identifier limit', () => {
  let app: INestApplication;

  beforeAll(async () => {
    app = await createTestApp({
      environment: {
        LOGIN_RATE_LIMIT_ATTEMPTS: '100',
        RESET_REQUEST_RATE_LIMIT_ATTEMPTS: '2',
      },
    });
  });

  afterAll(async () => {
    await app.close();
  });

  const forgot = (identifier: string) =>
    request(app.getHttpServer())
      .post('/api/v1/auth/forgot')
      .set({ 'X-Requested-With': 'fetch' })
      .send({ identifier });

  it('counts every spelling of one phone together and leaves other phones alone', async () => {
    await forgot('0200000050').expect(202);
    await forgot('+233200000050').expect(202);
    const limited = await forgot('020 000 0050').expect(429);
    expect(limited.body).toMatchObject({ code: 'rate_limited' });
    await forgot('0200000051').expect(202);
  });
});
