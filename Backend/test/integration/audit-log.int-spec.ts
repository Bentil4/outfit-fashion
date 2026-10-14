import type { INestApplication } from '@nestjs/common';
import { afterAll, beforeAll, describe, expect, it } from '@jest/globals';
import { PrismaService } from '../../src/shared/database/index.js';
import { writeAuditLog } from '../../src/shared/audit/index.js';
import { generateUuidV7 } from '../../src/shared/ids/index.js';
import { createTestApp } from '../support/create-test-app.js';

describe('audit_logs (real PostgreSQL)', () => {
  let app: INestApplication;
  let prisma: PrismaService;

  beforeAll(async () => {
    app = await createTestApp();
    prisma = app.get(PrismaService);
  });

  afterAll(async () => {
    await app.close();
  });

  async function insertAuditRow(entityId: string): Promise<void> {
    await writeAuditLog(prisma, {
      actorUserId: null,
      action: 'test.created',
      entity: 'test',
      entityId,
      after: { passwordHash: 'secret-hash', token: 'abc', code: '123456', visible: 'yes' },
    });
  }

  it('creates only the Prisma-managed tables (pg-boss keeps its own schema)', async () => {
    const tables = await prisma.$queryRaw<{ table_name: string }[]>`
      SELECT table_name FROM information_schema.tables
      WHERE table_schema = 'public' AND table_type = 'BASE TABLE'
        AND table_name <> '_prisma_migrations'
      ORDER BY table_name`;
    expect(tables.map((row) => row.table_name)).toEqual([
      'audit_logs',
      'auth_codes',
      'notification_logs',
      'sessions',
      'users',
    ]);
  });

  it('blocks UPDATE, DELETE and TRUNCATE on audit_logs', async () => {
    const entityId = generateUuidV7();
    await insertAuditRow(entityId);
    await expect(
      prisma.$executeRaw`UPDATE audit_logs SET action = 'x' WHERE "entityId" = ${entityId}`,
    ).rejects.toThrow(/append-only/);
    await expect(
      prisma.$executeRaw`DELETE FROM audit_logs WHERE "entityId" = ${entityId}`,
    ).rejects.toThrow(/append-only/);
    await expect(prisma.$executeRaw`TRUNCATE audit_logs`).rejects.toThrow(/append-only/);
    await expect(
      prisma.auditLog.updateMany({ where: { entityId }, data: { action: 'y' } }),
    ).rejects.toThrow();
  });

  it('strips password hashes, tokens and codes from the stored after value', async () => {
    const entityId = generateUuidV7();
    await insertAuditRow(entityId);
    const row = await prisma.auditLog.findFirstOrThrow({ where: { entityId } });
    expect(row.after).toEqual({ visible: 'yes' });
  });

  it('keeps the audit row when the surrounding transaction commits', async () => {
    const entityId = generateUuidV7();
    await prisma.$transaction((transaction) =>
      writeAuditLog(transaction, { actorUserId: null, action: 'a', entity: 'test', entityId }),
    );
    expect(await prisma.auditLog.count({ where: { entityId } })).toBe(1);
  });

  it('leaves no audit row when the surrounding transaction rolls back', async () => {
    const entityId = generateUuidV7();
    const failingTransaction = prisma.$transaction(async (transaction) => {
      await writeAuditLog(transaction, {
        actorUserId: null,
        action: 'a',
        entity: 'test',
        entityId,
      });
      throw new Error('rollback');
    });
    await expect(failingTransaction).rejects.toThrow('rollback');
    expect(await prisma.auditLog.count({ where: { entityId } })).toBe(0);
  });
});
