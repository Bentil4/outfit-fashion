import type { Prisma } from '../../generated/prisma/client.js';
import type { DatabaseClient } from '../database/index.js';
import { generateUuidV7 } from '../ids/index.js';
import type { AuditEntry } from './audit-entry.js';
import { stripSecrets } from './strip-secrets.js';

export async function writeAuditLog(
  transaction: Pick<DatabaseClient, 'auditLog'>,
  entry: AuditEntry,
): Promise<void> {
  await transaction.auditLog.create({
    data: {
      id: generateUuidV7(),
      actorUserId: entry.actorUserId,
      action: entry.action,
      entity: entry.entity,
      entityId: entry.entityId,
      before: toJson(entry.before),
      after: toJson(entry.after),
      reason: entry.reason,
    },
  });
}

function toJson(value?: Record<string, unknown>): Prisma.InputJsonObject | undefined {
  return value === undefined ? undefined : (stripSecrets(value) as Prisma.InputJsonObject);
}
