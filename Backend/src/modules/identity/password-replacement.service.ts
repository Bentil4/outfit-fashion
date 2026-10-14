import { Injectable } from '@nestjs/common';
import type { User } from '../../generated/prisma/client.js';
import { writeAuditLog } from '../../shared/audit/index.js';
import { AuthCodeService } from './auth-code.service.js';
import { SessionRepository } from './data/session.repository.js';
import { UserRepository } from './data/user.repository.js';
import { invalidCode } from './domain/auth-errors.js';

export interface PasswordReplacement {
  user: User;
  codeId: string;
  passwordHash: string;
  now: Date;
}

@Injectable()
export class PasswordReplacementService {
  constructor(
    private readonly users: UserRepository,
    private readonly sessions: SessionRepository,
    private readonly codes: AuthCodeService,
  ) {}

  // Consuming the code, replacing the hash, ending sessions and auditing commit together.
  replaceAndEndSessions(change: PasswordReplacement): Promise<void> {
    const { user, codeId, passwordHash, now } = change;
    return this.users.runInTransaction(async (transaction) => {
      if (!(await this.codes.consume(codeId, now, transaction))) {
        throw invalidCode(false);
      }
      await this.users.replacePassword(user.id, passwordHash, transaction);
      const revoked = await this.sessions.revokeAllForUser(user.id, now, transaction);
      await writeAuditLog(transaction, {
        actorUserId: user.id,
        action: 'user.password-reset',
        entity: 'user',
        entityId: user.id,
        before: { wasForcedChange: user.mustChangePassword },
        after: { sessionsRevoked: revoked },
      });
    });
  }
}
