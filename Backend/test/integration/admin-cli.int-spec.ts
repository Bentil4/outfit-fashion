import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import type { INestApplication } from '@nestjs/common';
import { afterAll, beforeAll, describe, expect, it } from '@jest/globals';
import { IdentityService } from '../../src/modules/identity/index.js';
import { PrismaService } from '../../src/shared/database/index.js';
import { createTestApp } from '../support/create-test-app.js';
import {
  createMigratedDatabase,
  dropDatabase,
  resolveAdminUrl,
} from '../support/throwaway-database.js';
import type { MigratedDatabase } from '../support/throwaway-database.js';
import { buildTestEnvironment } from '../support/test-environment.js';
import { createUser, randomGhanaPhone } from '../support/user-factory.js';

const TSX_CLI = createRequire(import.meta.url).resolve('tsx/cli');
const PASSWORD = 'first admin password 1';
const NEW_PASSWORD = 'replacement password 2';

describe('create-admin and reset-admin CLIs (real PostgreSQL)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let database: MigratedDatabase;

  beforeAll(async () => {
    // Its own database: "an admin already exists" must not depend on other test files.
    database = await createMigratedDatabase(resolveAdminUrl());
    app = await createTestApp({ databaseUrl: database.url });
    prisma = app.get(PrismaService);
  });

  afterAll(async () => {
    await app.close();
    await dropDatabase(database.adminUrl, database.name);
  });

  function runCli(script: string, args: string[], extraEnv: Record<string, string>) {
    return spawnSync(process.execPath, [TSX_CLI, `cli/${script}.ts`, ...args], {
      env: { ...process.env, ...buildTestEnvironment(database.url), ...extraEnv },
      encoding: 'utf8',
    });
  }

  it('creates the first admin, refuses a second and honours --force', async () => {
    const phone = randomGhanaPhone();
    const env = { ADMIN_FULL_NAME: 'Owner', ADMIN_PHONE: phone, ADMIN_PASSWORD: PASSWORD };

    const first = runCli('create-admin', [], env);
    expect(first.status).toBe(0);
    expect(first.stdout + first.stderr).not.toContain(PASSWORD);
    expect(first.stdout + first.stderr).not.toContain(phone);

    const user = await prisma.user.findUniqueOrThrow({ where: { phone } });
    expect(user.role).toBe('admin');
    expect(user.passwordHash).toMatch(/^\$argon2id\$/);
    const audit = await prisma.auditLog.findFirstOrThrow({ where: { entityId: user.id } });
    expect(audit).toMatchObject({ action: 'user.created', actorUserId: null });
    expect(JSON.stringify(audit)).not.toContain('argon2');

    const second = runCli('create-admin', [], { ...env, ADMIN_PHONE: randomGhanaPhone() });
    expect(second.status).not.toBe(0);
    expect(second.stderr).toContain('already exists');

    const forced = runCli('create-admin', ['--force'], { ...env, ADMIN_PHONE: randomGhanaPhone() });
    expect(forced.status).toBe(0);
  });

  it('resets an admin password, unlocks the account and revokes sessions', async () => {
    const phone = randomGhanaPhone();
    runCli('create-admin', ['--force'], {
      ADMIN_FULL_NAME: 'Owner',
      ADMIN_PHONE: phone,
      ADMIN_PASSWORD: PASSWORD,
    });
    const user = await prisma.user.findUniqueOrThrow({ where: { phone } });
    const { token } = await app.get(IdentityService).createSession(user.id);
    await prisma.user.update({
      where: { id: user.id },
      data: { failedLoginCount: 5, lockedUntil: new Date(Date.now() + 600_000) },
    });

    const reset = runCli('reset-admin', ['--identifier', phone], { ADMIN_PASSWORD: NEW_PASSWORD });
    expect(reset.status).toBe(0);
    expect(reset.stdout + reset.stderr).not.toContain(NEW_PASSWORD);

    await expect(app.get(IdentityService).resolveSession(token)).resolves.toBeNull();
    await expect(
      app.get(IdentityService).verifyCredentials(phone, NEW_PASSWORD),
    ).resolves.toMatchObject({ id: user.id });
    const audit = await prisma.auditLog.findFirstOrThrow({
      where: { entityId: user.id, action: 'user.admin_password_reset' },
    });
    expect(audit.actorUserId).toBeNull();
  });

  it('fails with a clear message and non-zero exit for an unknown identifier', () => {
    const result = runCli('reset-admin', ['--identifier', '0200000001'], {
      ADMIN_PASSWORD: NEW_PASSWORD,
    });
    expect(result.status).not.toBe(0);
    expect(result.stderr).toContain('No admin account matches');
  });

  it('refuses to reset a staff user and changes nothing', async () => {
    const staff = await createUser(app, { role: 'staff' });
    const result = runCli('reset-admin', ['--identifier', staff.phone], {
      ADMIN_PASSWORD: NEW_PASSWORD,
    });
    expect(result.status).not.toBe(0);
    expect(result.stderr).toContain('No admin account matches');
    const after = await prisma.user.findUniqueOrThrow({ where: { id: staff.id } });
    expect(after.passwordHash).toBe(staff.passwordHash);
    expect(await prisma.auditLog.count({ where: { entityId: staff.id } })).toBe(0);
  });

  it('refuses to reset a deactivated admin', async () => {
    const admin = await createUser(app, { role: 'admin', isActive: false });
    const result = runCli('reset-admin', ['--identifier', admin.phone], {
      ADMIN_PASSWORD: NEW_PASSWORD,
    });
    expect(result.status).not.toBe(0);
    expect(result.stderr).toContain('deactivated');
  });

  it('rejects a short password, a duplicate phone, a blank name and a bad email', async () => {
    const phone = randomGhanaPhone();
    const base = { ADMIN_FULL_NAME: 'Owner', ADMIN_PHONE: phone, ADMIN_PASSWORD: PASSWORD };
    const short = runCli('create-admin', ['--force'], { ...base, ADMIN_PASSWORD: 'short' });
    expect(short.status).not.toBe(0);
    expect(short.stderr).toContain('at least 12 characters');

    expect(runCli('create-admin', ['--force'], base).status).toBe(0);
    const duplicate = runCli('create-admin', ['--force'], base);
    expect(duplicate.status).not.toBe(0);
    expect(duplicate.stderr).toContain('already exists');

    const fresh = { ...base, ADMIN_PHONE: randomGhanaPhone() };
    const blank = runCli('create-admin', ['--force'], { ...fresh, ADMIN_FULL_NAME: '   ' });
    expect(blank.stderr).toContain('full name is required');
    const badEmail = runCli('create-admin', ['--force'], { ...fresh, ADMIN_EMAIL: 'nope' });
    expect(badEmail.stderr).toContain('email address is not valid');
  });

  it('stores the email trimmed and lowercased', async () => {
    const phone = randomGhanaPhone();
    const created = runCli('create-admin', ['--force'], {
      ADMIN_FULL_NAME: 'Owner',
      ADMIN_PHONE: phone,
      ADMIN_PASSWORD: PASSWORD,
      ADMIN_EMAIL: ' Owner@Shop.COM ',
    });
    expect(created.status).toBe(0);
    const user = await prisma.user.findUniqueOrThrow({ where: { phone } });
    expect(user.email).toBe('owner@shop.com');
  });
});
