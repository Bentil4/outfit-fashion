import type { INestApplication } from '@nestjs/common';
import { Logger } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it, jest } from '@jest/globals';
import { FORGOT_MINIMUM_RESPONSE_MS } from '../../src/modules/identity/domain/response-timing.js';
import { StubOutbox } from '../../src/modules/notifications/adapters/stub-outbox.js';
import { PrismaService } from '../../src/shared/database/index.js';
import { createTestApp } from '../support/create-test-app.js';
import { readSentCode } from '../support/read-sent-code.js';
import { TEST_PASSWORD, createUser } from '../support/user-factory.js';

const CSRF = { 'X-Requested-With': 'fetch' };
const NEW_PASSWORD = 'a brand new passphrase';
const GENERIC_MESSAGE = 'If that account exists, we sent a code on WhatsApp.';

describe('reset password by code (real PostgreSQL)', () => {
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

  const post = (path: string, body: object = {}) =>
    request(app.getHttpServer()).post(`/api/v1/auth/${path}`).set(CSRF).send(body);

  const forgot = (identifier: string) => post('forgot', { identifier });

  const reset = (body: { identifier: string; code: string; newPassword?: string }) =>
    post('reset', { newPassword: NEW_PASSWORD, ...body });

  async function requestCode(user: { phone: string }): Promise<string> {
    await forgot(user.phone).expect(202);
    return readSentCode(app, user.phone);
  }

  async function signIn(user: { phone: string }, password = TEST_PASSWORD) {
    const login = await post('login', { identifier: user.phone, password });
    if (login.status !== 200) {
      return login;
    }
    const code = await readSentCode(app, user.phone);
    return post('verify', { pendingToken: login.body.pendingToken, code });
  }

  it('resets the password, revokes every session and does not sign the user in', async () => {
    const user = await createUser(app);
    const first = await signIn(user);
    const second = await signIn(user);
    const cookie = (response: request.Response) =>
      (response.headers['set-cookie'] as unknown as string[])[0].split(';')[0];
    const code = await requestCode(user);
    const response = await reset({ identifier: user.phone, code }).expect(204);
    expect(response.headers['set-cookie']).toBeUndefined();
    for (const session of [first, second]) {
      await request(app.getHttpServer())
        .get('/api/v1/auth/me')
        .set('Cookie', cookie(session))
        .expect(401);
    }
    expect(await prisma.session.count({ where: { userId: user.id, revokedAt: null } })).toBe(0);
    const old = await post('login', { identifier: user.phone, password: TEST_PASSWORD });
    expect(old.status).toBe(401);
    await signIn(user, NEW_PASSWORD).then((result) => expect(result.status).toBe(200));
  });

  it('answers forgot with the same 202 and body for known, unknown, deactivated and malformed', async () => {
    const known = await createUser(app);
    const inactive = await createUser(app, { isActive: false });
    const responses = [];
    for (const identifier of [known.phone, '0200000000', inactive.phone, 'not an identifier']) {
      responses.push(await forgot(identifier).expect(202));
    }
    expect(new Set(responses.map((response) => JSON.stringify(response.body))).size).toBe(1);
    expect(responses[0].body).toEqual({ message: GENERIC_MESSAGE });
  });

  it('sends nothing for unknown, deactivated and malformed identifiers', async () => {
    const outbox = app.get(StubOutbox);
    const inactive = await createUser(app, { isActive: false });
    const silent = ['+233200000001', inactive.phone];
    for (const identifier of ['0200000001', inactive.phone, 'nobody@shop.test', '123']) {
      await forgot(identifier).expect(202);
    }
    await new Promise((resolve) => setTimeout(resolve, 500));
    expect(outbox.list().filter((item) => silent.includes(item.recipient.phone ?? ''))).toEqual([]);
    expect(await prisma.authCode.count({ where: { userId: inactive.id } })).toBe(0);
  });

  it('takes about as long for a known account as for an unknown one', async () => {
    const known = await createUser(app);
    const timed = async (identifier: string) => {
      const started = Date.now();
      await forgot(identifier).expect(202);
      return Date.now() - started;
    };
    const [knownMs, unknownMs] = [await timed(known.phone), await timed('0200000002')];
    expect(knownMs).toBeGreaterThanOrEqual(FORGOT_MINIMUM_RESPONSE_MS - 10);
    expect(unknownMs).toBeGreaterThanOrEqual(FORGOT_MINIMUM_RESPONSE_MS - 10);
  });

  it('finds the account by email as well', async () => {
    const user = await createUser(app);
    const email = `${user.id}@shop.test`;
    await prisma.user.update({ where: { id: user.id }, data: { email } });
    await forgot(email).expect(202);
    await reset({ identifier: email, code: await readSentCode(app, user.phone) }).expect(204);
  });

  it('invalidates older reset codes when a new one is requested', async () => {
    const user = await createUser(app);
    const older = await requestCode(user);
    const newer = await requestCode(user);
    expect(await prisma.authCode.count({ where: { userId: user.id, purpose: 'reset' } })).toBe(1);
    if (older !== newer) {
      const stale = await reset({ identifier: user.phone, code: older }).expect(401);
      expect(stale.body.message).toBe('That code is not right.');
    }
    await reset({ identifier: user.phone, code: newer }).expect(204);
  });

  it('rejects a wrong code, counts the attempt and invalidates at the limit', async () => {
    const user = await createUser(app);
    const code = await requestCode(user);
    const wrong = code === '000000' ? '000001' : '000000';
    for (let attempt = 1; attempt <= 4; attempt += 1) {
      const response = await reset({ identifier: user.phone, code: wrong }).expect(401);
      expect(response.body).toEqual({ code: 'invalid_code', message: 'That code is not right.' });
    }
    const last = await reset({ identifier: user.phone, code: wrong }).expect(401);
    expect(last.body.details).toEqual({ restartRequired: true });
    const afterLimit = await reset({ identifier: user.phone, code }).expect(401);
    expect(afterLimit.body.message).toBe('That code is not right.');
    const login = await post('login', { identifier: user.phone, password: TEST_PASSWORD });
    expect(login.status).toBe(200);
  });

  it('rejects an expired code', async () => {
    const user = await createUser(app);
    const code = await requestCode(user);
    await prisma.authCode.updateMany({
      where: { userId: user.id },
      data: { expiresAt: new Date(Date.now() - 1000) },
    });
    const response = await reset({ identifier: user.phone, code }).expect(401);
    expect(response.body.message).toBe('That code is not right.');
  });

  it('rejects a consumed code', async () => {
    const user = await createUser(app);
    const code = await requestCode(user);
    await reset({ identifier: user.phone, code }).expect(204);
    await reset({ identifier: user.phone, code, newPassword: 'yet another passphrase' }).expect(
      401,
    );
  });

  it('answers 401 for an unknown identifier without revealing that', async () => {
    const response = await reset({ identifier: '0200000003', code: '123456' }).expect(401);
    expect(response.body.message).toBe('That code is not right.');
  });

  it('rejects a too-short or unchanged password and keeps the code usable', async () => {
    const user = await createUser(app);
    const code = await requestCode(user);
    const short = await reset({ identifier: user.phone, code, newPassword: 'short' }).expect(400);
    expect(short.body).toMatchObject({ code: 'password_rule_violated' });
    expect(short.body.details.rule).toBe('too_short');
    const same = await reset({ identifier: user.phone, code, newPassword: TEST_PASSWORD });
    expect(same.status).toBe(400);
    expect(same.body.details.rule).toBe('same_as_current');
    await reset({ identifier: user.phone, code }).expect(204);
  });

  it('clears lockout and the forced password change', async () => {
    const user = await createUser(app, { mustChangePassword: true });
    await prisma.user.update({
      where: { id: user.id },
      data: { failedLoginCount: 5, lockedUntil: new Date(Date.now() + 600_000) },
    });
    const code = await requestCode(user);
    await reset({ identifier: user.phone, code }).expect(204);
    const after = await prisma.user.findUniqueOrThrow({ where: { id: user.id } });
    expect(after).toMatchObject({
      failedLoginCount: 0,
      lockedUntil: null,
      mustChangePassword: false,
    });
    expect(after.passwordHash).toContain('$argon2id$');
  });

  it('writes one audit row and no secrets reach the audit log or the logs', async () => {
    const logged: string[] = [];
    const capture = (...args: unknown[]) => void logged.push(args.map(String).join(' '));
    const spies = (['log', 'warn', 'error', 'debug'] as const).map((level) =>
      jest.spyOn(Logger.prototype, level).mockImplementation(capture),
    );
    const user = await createUser(app);
    const code = await requestCode(user);
    await reset({ identifier: user.phone, code }).expect(204);
    spies.forEach((spy) => spy.mockRestore());
    const audits = await prisma.auditLog.findMany({ where: { entityId: user.id } });
    expect(audits.filter((audit) => audit.action === 'user.password-reset')).toHaveLength(1);
    for (const secret of [code, NEW_PASSWORD, user.phone]) {
      expect(JSON.stringify(audits)).not.toContain(secret);
      expect(logged.join('\n')).not.toContain(secret);
    }
  });

  it('turns two parallel resets with the right code into one success', async () => {
    const user = await createUser(app);
    const code = await requestCode(user);
    const responses = await Promise.all([
      reset({ identifier: user.phone, code }),
      reset({ identifier: user.phone, code }),
    ]);
    expect(responses.map((response) => response.status).sort()).toEqual([204, 401]);
  });

  const replySequence = async (identifier: string, code: string) => {
    const replies = [];
    for (let attempt = 1; attempt <= 7; attempt += 1) {
      const { status, body } = await reset({ identifier, code });
      replies.push({ status, ...body });
    }
    return replies;
  };

  it('replies to wrong codes the same way for a known user and an unknown identifier', async () => {
    const user = await createUser(app);
    const code = await requestCode(user);
    const wrong = code === '000000' ? '000001' : '000000';
    const known = await replySequence(user.phone, wrong);
    const unknown = await replySequence('0200000077', wrong);
    expect(known).toEqual(unknown);
    expect(known.map((reply) => reply.details?.restartRequired === true)).toEqual([
      false,
      false,
      false,
      false,
      true,
      true,
      true,
    ]);
  });

  it('replies the same for a deactivated or code-less account as for an unknown one', async () => {
    const inactive = await createUser(app, { isActive: false });
    const codeless = await createUser(app);
    const unknown = await replySequence('0200000078', '123456');
    expect(await replySequence(inactive.phone, '123456')).toEqual(unknown);
    expect(await replySequence(codeless.phone, '123456')).toEqual(unknown);
  });

  it('keeps the code usable through three weak passwords, then accepts a strong one', async () => {
    const user = await createUser(app);
    const code = await requestCode(user);
    for (const newPassword of ['short', 'tiny', TEST_PASSWORD]) {
      await reset({ identifier: user.phone, code, newPassword }).expect(400);
    }
    const row = await prisma.authCode.findFirstOrThrow({ where: { userId: user.id } });
    expect(row.attempts).toBe(0);
    await reset({ identifier: user.phone, code }).expect(204);
  });

  it('still spends an attempt on a wrong code when the password is weak', async () => {
    const user = await createUser(app);
    const code = await requestCode(user);
    const wrong = code === '000000' ? '000001' : '000000';
    for (let attempt = 1; attempt <= 5; attempt += 1) {
      await reset({ identifier: user.phone, code: wrong, newPassword: 'short' }).expect(401);
    }
    await reset({ identifier: user.phone, code }).expect(401);
  });

  it('replaces the code on a second forgot and gives the new one a fresh attempt count', async () => {
    const user = await createUser(app);
    const older = await requestCode(user);
    const wrong = older === '000000' ? '000001' : '000000';
    await reset({ identifier: user.phone, code: wrong }).expect(401);
    await reset({ identifier: user.phone, code: wrong }).expect(401);
    const newer = await requestCode(user);
    const row = await prisma.authCode.findFirstOrThrow({ where: { userId: user.id } });
    expect(row.attempts).toBe(0);
    if (older !== newer) {
      await reset({ identifier: user.phone, code: older }).expect(401);
    }
    await reset({ identifier: user.phone, code: newer }).expect(204);
  });

  it('requires the CSRF header on forgot and reset', async () => {
    for (const path of ['forgot', 'reset']) {
      const response = await request(app.getHttpServer()).post(`/api/v1/auth/${path}`).send({});
      expect(response.status).toBe(403);
    }
  });
});
