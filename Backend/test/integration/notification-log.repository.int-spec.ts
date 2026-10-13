import type { INestApplication } from '@nestjs/common';
import { afterAll, beforeAll, describe, expect, it } from '@jest/globals';
import { NotificationLogRepository } from '../../src/modules/notifications/data/notification-log.repository.js';
import { PrismaService } from '../../src/shared/database/index.js';
import { generateUuidV7 } from '../../src/shared/ids/index.js';
import { createTestApp } from '../support/create-test-app.js';

describe('NotificationLogRepository (real PostgreSQL)', () => {
  let app: INestApplication;
  let repository: NotificationLogRepository;
  let prisma: PrismaService;

  beforeAll(async () => {
    app = await createTestApp();
    repository = app.get(NotificationLogRepository);
    prisma = app.get(PrismaService);
  });

  afterAll(async () => {
    await app.close();
  });

  function claim(notificationId: string, attempt: number): Promise<boolean> {
    return repository.claimAttempt({
      notificationId,
      attempt,
      templateKey: 'auth.login-code',
      channel: 'whatsapp',
      recipientRef: '+233******567',
    });
  }

  it('returns false when the same (notificationId, attempt) is claimed twice', async () => {
    const id = generateUuidV7();
    expect(await claim(id, 1)).toBe(true);
    expect(await claim(id, 1)).toBe(false);
    expect(await prisma.notificationLog.count({ where: { notificationId: id } })).toBe(1);
  });

  it('flips only queued rows with a lower attempt to failed', async () => {
    const id = generateUuidV7();
    await claim(id, 1);
    await claim(id, 2);
    await claim(id, 3);
    await repository.markSent(id, 2);
    await repository.failInterruptedAttempts(id, 3);
    const rows = await prisma.notificationLog.findMany({
      where: { notificationId: id },
      orderBy: { attempt: 'asc' },
    });
    expect(rows.map((row) => [row.attempt, row.status])).toEqual([
      [1, 'failed'],
      [2, 'sent'],
      [3, 'queued'],
    ]);
  });

  it('reports sent only once a row is marked sent', async () => {
    const id = generateUuidV7();
    await claim(id, 1);
    expect(await repository.hasSent(id)).toBe(false);
    await repository.markFailed(id, 1, 'boom');
    expect(await repository.hasSent(id)).toBe(false);
    await claim(id, 2);
    await repository.markSent(id, 2);
    expect(await repository.hasSent(id)).toBe(true);
  });
});
