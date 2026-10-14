import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, afterEach, beforeAll, describe, expect, it, jest } from '@jest/globals';
import { PrismaService } from '../../src/shared/database/index.js';
import { NotificationsService } from '../../src/modules/notifications/index.js';
import { createTestApp } from '../support/create-test-app.js';
import { readSentCode } from '../support/read-sent-code.js';
import { TEST_PASSWORD, createUser } from '../support/user-factory.js';

const CSRF = { 'X-Requested-With': 'fetch' };

describe('sign in with password and code (real PostgreSQL)', () => {
  let app: INestApplication;
  let prisma: PrismaService;

  beforeAll(async () => {
    app = await createTestApp({
      environment: { NOTIFICATION_WORKER_ENABLED: 'true', LOGIN_RATE_LIMIT_ATTEMPTS: '1000' },
    });
    prisma = app.get(PrismaService);
  });

  afterAll(async () => {
    await app.close();
  });

  const server = () => app.getHttpServer();
  const post = (path: string, body: object = {}) =>
    request(server()).post(`/api/v1/auth/${path}`).set(CSRF).send(body);

  async function startLogin(user: { phone: string }, identifier = user.phone) {
    const response = await post('login', { identifier, password: TEST_PASSWORD }).expect(200);
    const code = await readSentCode(app, user.phone);
    return { pendingToken: response.body.pendingToken as string, code, body: response.body };
  }

  async function signIn(user: { phone: string }): Promise<string> {
    const { pendingToken, code } = await startLogin(user);
    const response = await post('verify', { pendingToken, code }).expect(200);
    return (response.headers['set-cookie'] as unknown as string[])[0].split(';')[0];
  }

  it('sends a code, returns a pending token and masked phone, and creates no session', async () => {
    const user = await createUser(app);
    const { body } = await startLogin(user);
    expect(body.maskedPhone).toMatch(/^0\d\d \*\*\* \d{4}$/);
    expect(body.pendingToken.length).toBeGreaterThan(20);
    expect(await prisma.session.count({ where: { userId: user.id } })).toBe(0);
  });

  it('finds the same user by 0-prefixed and +233 phone and by email', async () => {
    const user = await createUser(app);
    await prisma.user.update({ where: { id: user.id }, data: { email: `${user.id}@shop.test` } });
    for (const identifier of [
      user.phone.replace('+233', '0'),
      user.phone,
      `${user.id}@shop.test`,
    ]) {
      await startLogin(user, identifier);
    }
  });

  it('returns one identical 401 for unknown, wrong password and deactivated', async () => {
    const active = await createUser(app);
    const inactive = await createUser(app, { isActive: false });
    const attempts = [
      { identifier: '0200000000', password: 'whatever password' },
      { identifier: active.phone, password: 'wrong password!!' },
      { identifier: inactive.phone, password: TEST_PASSWORD },
    ];
    const bodies = [];
    for (const attempt of attempts) {
      const response = await post('login', attempt).expect(401);
      bodies.push(response.body);
    }
    expect(new Set(bodies.map((body) => JSON.stringify(body))).size).toBe(1);
    expect(bodies[0].message).toBe('That email, phone or password did not match.');
  });

  it('answers a locked account with the lockout message', async () => {
    const user = await createUser(app);
    await prisma.user.update({
      where: { id: user.id },
      data: { failedLoginCount: 5, lockedUntil: new Date(Date.now() + 600_000) },
    });
    const response = await post('login', { identifier: user.phone, password: TEST_PASSWORD });
    expect(response.status).toBe(401);
    expect(response.body.message).toBe('Too many tries. Wait 15 minutes or call the owner.');
  });

  it('creates one session, consumes the code and audits auth.login on a correct code', async () => {
    const user = await createUser(app);
    const { pendingToken, code } = await startLogin(user);
    const response = await post('verify', { pendingToken, code }).expect(200);
    expect(response.headers['set-cookie']?.[0]).toMatch(/outfits_session=.+HttpOnly/);
    expect(response.body).toEqual({ id: user.id, name: 'Test User', role: 'staff' });
    expect(await prisma.session.count({ where: { userId: user.id } })).toBe(1);
    const row = await prisma.authCode.findFirstOrThrow({ where: { userId: user.id } });
    expect(row.consumedAt).not.toBeNull();
    const audits = await prisma.auditLog.findMany({ where: { entityId: user.id } });
    expect(audits.filter((audit) => audit.action === 'auth.login')).toHaveLength(1);
    expect(JSON.stringify(audits)).not.toContain(code);
    expect(JSON.stringify(audits)).not.toContain(pendingToken);
  });

  it('rejects a consumed code and leaves the pending token unusable', async () => {
    const user = await createUser(app);
    const { pendingToken, code } = await startLogin(user);
    await post('verify', { pendingToken, code }).expect(200);
    const again = await post('verify', { pendingToken, code }).expect(401);
    expect(again.body.code).toBe('login_expired');
    expect(await prisma.session.count({ where: { userId: user.id } })).toBe(1);
  });

  it('counts a wrong code and invalidates the code at the attempt limit', async () => {
    const user = await createUser(app);
    const { pendingToken, code } = await startLogin(user);
    const wrong = code === '000000' ? '000001' : '000000';
    for (let attempt = 1; attempt <= 4; attempt += 1) {
      const response = await post('verify', { pendingToken, code: wrong }).expect(401);
      expect(response.body).toEqual({ code: 'invalid_code', message: 'That code is not right.' });
    }
    const last = await post('verify', { pendingToken, code: wrong }).expect(401);
    expect(last.body.details).toEqual({ restartRequired: true });
    const afterLimit = await post('verify', { pendingToken, code }).expect(401);
    expect(afterLimit.body.code).toBe('login_expired');
    expect(await prisma.session.count({ where: { userId: user.id } })).toBe(0);
  });

  it('rejects an expired code', async () => {
    const user = await createUser(app);
    const { pendingToken, code } = await startLogin(user);
    await prisma.authCode.updateMany({
      where: { userId: user.id },
      data: { expiresAt: new Date(Date.now() - 1000) },
    });
    const response = await post('verify', { pendingToken, code }).expect(401);
    expect(response.body.message).toBe('That code is not right.');
  });

  it('never lets parallel guesses exceed the attempt limit', async () => {
    const user = await createUser(app);
    const { pendingToken, code } = await startLogin(user);
    const wrong = code === '000000' ? '000001' : '000000';
    await Promise.all(
      Array.from({ length: 5 }, () => post('verify', { pendingToken, code: wrong })),
    );
    await post('verify', { pendingToken, code }).expect(401);
    expect(await prisma.session.count({ where: { userId: user.id } })).toBe(0);
  });

  it('throttles a resend within 30 seconds, then replaces the old code', async () => {
    const user = await createUser(app);
    const { pendingToken } = await startLogin(user);
    const firstRow = await prisma.authCode.findFirstOrThrow({ where: { userId: user.id } });
    const soon = await post('resend-code', { pendingToken }).expect(429);
    expect(soon.body.details.retryAfterSeconds).toBeGreaterThan(0);
    await prisma.authCode.updateMany({
      where: { userId: user.id },
      data: { createdAt: new Date(Date.now() - 31_000) },
    });
    const resent = await post('resend-code', { pendingToken }).expect(200);
    expect(resent.body.maskedPhone).toMatch(/\*\*\*/);
    const secondCode = await readSentCode(app, user.phone);
    const active = await prisma.authCode.findMany({ where: { userId: user.id, consumedAt: null } });
    expect(active).toHaveLength(1);
    expect(active[0].id).not.toBe(firstRow.id);
    await post('verify', { pendingToken, code: secondCode }).expect(200);
  });

  it('requires the CSRF header on login, verify and resend', async () => {
    for (const path of ['login', 'verify', 'resend-code']) {
      const response = await request(server()).post(`/api/v1/auth/${path}`).send({});
      expect(response.status).toBe(403);
      expect(response.body.code).toBe('csrf_header_missing');
    }
  });

  it('returns id, name and role from me, and revokes the session on logout', async () => {
    const user = await createUser(app, { role: 'admin' });
    const cookie = await signIn(user);
    const me = await request(server()).get('/api/v1/auth/me').set('Cookie', cookie).expect(200);
    expect(me.body).toEqual({ id: user.id, name: 'Test User', role: 'admin' });
    await post('keepalive').set('Cookie', cookie).expect(204);
    const out = await post('logout').set('Cookie', cookie).expect(204);
    expect(out.headers['set-cookie']?.[0]).toMatch(/outfits_session=;/);
    await request(server()).get('/api/v1/auth/me').set('Cookie', cookie).expect(401);
    expect(
      await prisma.auditLog.count({ where: { action: 'auth.logout', entityId: user.id } }),
    ).toBe(1);
  });

  it('restricts a mustChangePassword session until the password is changed', async () => {
    const user = await createUser(app, { mustChangePassword: true });
    const cookie = await signIn(user);
    await request(server()).get('/api/v1/auth/me').set('Cookie', cookie).expect(200);
    const blocked = await post('keepalive').set('Cookie', cookie).expect(403);
    expect(blocked.body.code).toBe('password_change_required');
    await post('change-password', { newPassword: 'a brand new passphrase' })
      .set('Cookie', cookie)
      .expect(204);
    await post('keepalive').set('Cookie', cookie).expect(204);
    const audits = await prisma.auditLog.findMany({
      where: { action: 'auth.password_changed', entityId: user.id },
    });
    expect(audits).toHaveLength(1);
    expect(audits[0].before).toEqual({ wasForcedChange: true });
    expect(JSON.stringify(audits)).not.toContain('brand new');
  });

  it('rejects a new password that is too short or equals the current one', async () => {
    const user = await createUser(app);
    const cookie = await signIn(user);
    const short = await post('change-password', { newPassword: 'short' })
      .set('Cookie', cookie)
      .expect(400);
    expect(short.body).toMatchObject({ code: 'password_rule_violated' });
    expect(short.body.details.rule).toBe('too_short');
    const same = await post('change-password', { newPassword: TEST_PASSWORD })
      .set('Cookie', cookie)
      .expect(400);
    expect(same.body.details.rule).toBe('same_as_current');
  });
  const backdate = (userId: string, data: { createdAt?: Date; loginStartedAt?: Date }) =>
    prisma.authCode.updateMany({ where: { userId }, data });

  it('accepts a code typed with a space in it', async () => {
    const user = await createUser(app);
    const { pendingToken, code } = await startLogin(user);
    const spaced = `${code.slice(0, 3)} ${code.slice(3)}`;
    await post('verify', { pendingToken, code: spaced }).expect(200);
  });

  it('does not extend the pending lifetime when a code is resent', async () => {
    const user = await createUser(app);
    const { pendingToken } = await startLogin(user);
    const started = new Date(Date.now() - 9 * 60_000);
    await backdate(user.id, { createdAt: new Date(Date.now() - 31_000), loginStartedAt: started });
    await post('resend-code', { pendingToken }).expect(200);
    const row = await prisma.authCode.findFirstOrThrow({ where: { userId: user.id } });
    expect(row.loginStartedAt.getTime()).toBe(started.getTime());
    await backdate(user.id, {
      createdAt: new Date(Date.now() - 31_000),
      loginStartedAt: new Date(Date.now() - 11 * 60_000),
    });
    const late = await post('resend-code', { pendingToken }).expect(401);
    expect(late.body.code).toBe('login_expired');
  });

  it('rejects verify and resend once the pending login is older than its lifetime', async () => {
    const user = await createUser(app);
    const { pendingToken, code } = await startLogin(user);
    await backdate(user.id, {
      createdAt: new Date(Date.now() - 31_000),
      loginStartedAt: new Date(Date.now() - 11 * 60_000),
    });
    const verify = await post('verify', { pendingToken, code }).expect(401);
    const resend = await post('resend-code', { pendingToken }).expect(401);
    expect([verify.body.code, resend.body.code]).toEqual(['login_expired', 'login_expired']);
  });

  it('does not let a user deactivated after login finish verify', async () => {
    const user = await createUser(app);
    const { pendingToken, code } = await startLogin(user);
    await prisma.user.update({ where: { id: user.id }, data: { isActive: false } });
    const response = await post('verify', { pendingToken, code }).expect(401);
    expect(response.body.code).toBe('login_expired');
    expect(await prisma.session.count({ where: { userId: user.id } })).toBe(0);
  });

  it('turns two parallel verifies with the right code into one session', async () => {
    const user = await createUser(app);
    const { pendingToken, code } = await startLogin(user);
    const responses = await Promise.all([
      post('verify', { pendingToken, code }),
      post('verify', { pendingToken, code }),
    ]);
    expect(responses.map((response) => response.status).sort()).toEqual([200, 401]);
    expect(await prisma.session.count({ where: { userId: user.id } })).toBe(1);
  });

  it('turns two parallel resends into one success and one 429', async () => {
    const user = await createUser(app);
    const { pendingToken } = await startLogin(user);
    await backdate(user.id, { createdAt: new Date(Date.now() - 31_000) });
    const responses = await Promise.all([
      post('resend-code', { pendingToken }),
      post('resend-code', { pendingToken }),
    ]);
    expect(responses.map((response) => response.status).sort()).toEqual([200, 429]);
  });

  describe('when the code cannot be queued', () => {
    afterEach(() => {
      jest.restoreAllMocks();
    });

    const failDelivery = () =>
      jest
        .spyOn(app.get(NotificationsService), 'send')
        .mockResolvedValue({ notificationId: 'none', queued: false });

    it('answers 503 code_not_sent on login and leaves no usable code', async () => {
      const user = await createUser(app);
      failDelivery();
      const response = await post('login', { identifier: user.phone, password: TEST_PASSWORD });
      expect(response.status).toBe(503);
      expect(response.body.code).toBe('code_not_sent');
      expect(await prisma.authCode.count({ where: { userId: user.id } })).toBe(0);
    });

    it('answers 503 code_not_sent on resend and leaves no usable code', async () => {
      const user = await createUser(app);
      const { pendingToken } = await startLogin(user);
      await backdate(user.id, { createdAt: new Date(Date.now() - 31_000) });
      failDelivery();
      const response = await post('resend-code', { pendingToken }).expect(503);
      expect(response.body.code).toBe('code_not_sent');
      expect(await prisma.authCode.count({ where: { userId: user.id } })).toBe(0);
    });
  });

  it('rejects a second session after the password changes and keeps the current one', async () => {
    const user = await createUser(app);
    const current = await signIn(user);
    const other = await signIn(user);
    await post('change-password', { newPassword: 'a brand new passphrase' })
      .set('Cookie', current)
      .expect(204);
    await request(server()).get('/api/v1/auth/me').set('Cookie', other).expect(401);
    await request(server()).get('/api/v1/auth/me').set('Cookie', current).expect(200);
  });
});
