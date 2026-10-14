import { Logger } from '@nestjs/common';
import type { INestApplication } from '@nestjs/common';
import { afterAll, beforeAll, describe, expect, it, jest } from '@jest/globals';
import { IdentityService } from '../../src/modules/identity/index.js';
import { PasswordService } from '../../src/modules/identity/password.service.js';
import { PrismaService } from '../../src/shared/database/index.js';
import { createTestApp } from '../support/create-test-app.js';
import { TEST_PASSWORD, createUser } from '../support/user-factory.js';

const THRESHOLD = 5;

describe('credential checks and lockout (real PostgreSQL)', () => {
  let app: INestApplication;
  let identity: IdentityService;
  let prisma: PrismaService;

  beforeAll(async () => {
    app = await createTestApp();
    identity = app.get(IdentityService);
    prisma = app.get(PrismaService);
  });

  afterAll(async () => {
    await app.close();
  });

  async function failLogins(phone: string, times: number): Promise<void> {
    for (let attempt = 0; attempt < times; attempt += 1) {
      await expect(identity.verifyCredentials(phone, 'wrong password!!')).rejects.toMatchObject({
        envelope: { code: 'invalid_credentials' },
      });
    }
  }

  it('accepts the right password for a phone in any common format', async () => {
    const user = await createUser(app);
    const spaced = user.phone.replace('+233', '0');
    await expect(identity.verifyCredentials(spaced, TEST_PASSWORD)).resolves.toMatchObject({
      id: user.id,
    });
  });

  it('returns one identical error for unknown, wrong password and deactivated', async () => {
    const active = await createUser(app);
    const inactive = await createUser(app, { isActive: false });
    const attempts = [
      identity.verifyCredentials('0200000000', 'whatever password'),
      identity.verifyCredentials(active.phone, 'wrong password!!'),
      identity.verifyCredentials(inactive.phone, TEST_PASSWORD),
    ];
    const errors = await Promise.all(attempts.map((attempt) => attempt.catch((error) => error)));
    const envelopes = errors.map((error) => ({ status: error.getStatus(), ...error.envelope }));
    expect(new Set(envelopes.map((envelope) => JSON.stringify(envelope))).size).toBe(1);
    expect(envelopes[0].status).toBe(401);
  });

  it('locks for 15 minutes at the threshold and skips the password check while locked', async () => {
    const user = await createUser(app);
    await failLogins(user.phone, THRESHOLD);
    const locked = await prisma.user.findUniqueOrThrow({ where: { id: user.id } });
    const minutesLocked = ((locked.lockedUntil?.getTime() ?? 0) - Date.now()) / 60_000;
    expect(minutesLocked).toBeGreaterThan(14);
    expect(minutesLocked).toBeLessThanOrEqual(15);

    const verifySpy = jest.spyOn(app.get(PasswordService), 'verify');
    await expect(identity.verifyCredentials(user.phone, TEST_PASSWORD)).rejects.toMatchObject({
      envelope: {
        code: 'account_locked',
        message: 'Too many tries. Wait 15 minutes or call the owner.',
      },
    });
    expect(verifySpy).not.toHaveBeenCalled();
    verifySpy.mockRestore();
  });

  it('does not lock below the threshold and resets the counter on success', async () => {
    const user = await createUser(app);
    await failLogins(user.phone, THRESHOLD - 1);
    await identity.verifyCredentials(user.phone, TEST_PASSWORD);
    const after = await prisma.user.findUniqueOrThrow({ where: { id: user.id } });
    expect(after).toMatchObject({ failedLoginCount: 0, lockedUntil: null });
  });

  it('clears the lock once 15 minutes have passed', async () => {
    const user = await createUser(app);
    await prisma.user.update({
      where: { id: user.id },
      data: { failedLoginCount: THRESHOLD, lockedUntil: new Date(Date.now() - 1000) },
    });
    await expect(identity.verifyCredentials(user.phone, TEST_PASSWORD)).resolves.toBeDefined();
    const after = await prisma.user.findUniqueOrThrow({ where: { id: user.id } });
    expect(after).toMatchObject({ failedLoginCount: 0, lockedUntil: null });
  });

  it('logs only the user id and outcome, never credentials or contact details', async () => {
    const user = await createUser(app);
    const lines: string[] = [];
    const capture = (message: unknown) => void lines.push(String(message));
    const warn = jest.spyOn(Logger.prototype, 'warn').mockImplementation(capture);
    const log = jest.spyOn(Logger.prototype, 'log').mockImplementation(capture);

    await failLogins(user.phone, 1);
    await identity.verifyCredentials(user.phone, TEST_PASSWORD);
    warn.mockRestore();
    log.mockRestore();

    const output = lines.join('\n');
    expect(output).toContain(`userId=${user.id}`);
    expect(output).toContain('outcome=failed');
    for (const secret of [TEST_PASSWORD, 'wrong password!!', user.phone, user.phone.slice(4)]) {
      expect(output).not.toContain(secret);
    }
  });
  describe('uniform lockout reply', () => {
    async function collectReplies(identifiers: string[], password: string) {
      return Promise.all(
        identifiers.map((identifier) =>
          identity.verifyCredentials(identifier, password).catch((error) => ({
            status: error.getStatus(),
            ...error.envelope,
          })),
        ),
      );
    }

    async function threeAccounts() {
      const real = await createUser(app);
      const inactive = await createUser(app, { isActive: false });
      return [real.phone, inactive.phone, `024${String(Date.now()).slice(-7)}`];
    }

    it('gives unknown, deactivated and real identifiers the same generic reply below the threshold', async () => {
      const identifiers = await threeAccounts();
      for (let attempt = 0; attempt < THRESHOLD; attempt += 1) {
        const replies = await collectReplies(identifiers, 'wrong password!!');
        expect(new Set(replies.map((reply) => JSON.stringify(reply))).size).toBe(1);
        expect(replies[0]).toMatchObject({ status: 401, code: 'invalid_credentials' });
      }
    });

    it('gives unknown, deactivated and real identifiers the same lockout reply at the threshold', async () => {
      const identifiers = await threeAccounts();
      for (let attempt = 0; attempt < THRESHOLD; attempt += 1) {
        await collectReplies(identifiers, 'wrong password!!');
      }
      const replies = await collectReplies(identifiers, TEST_PASSWORD);
      expect(new Set(replies.map((reply) => JSON.stringify(reply))).size).toBe(1);
      expect(replies[0]).toMatchObject({ status: 401, code: 'account_locked' });
    });

    it('does not let counters for other identifiers affect a successful login', async () => {
      const [, , unknown] = await threeAccounts();
      for (let attempt = 0; attempt < THRESHOLD; attempt += 1) {
        await collectReplies([unknown], 'wrong password!!');
      }
      const user = await createUser(app);
      await expect(identity.verifyCredentials(user.phone, TEST_PASSWORD)).resolves.toMatchObject({
        id: user.id,
      });
    });
  });
});
