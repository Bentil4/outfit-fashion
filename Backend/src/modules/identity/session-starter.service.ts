import { Injectable } from '@nestjs/common';
import { writeAuditLog } from '../../shared/audit/index.js';
import { AuthCodeService } from './auth-code.service.js';
import type { AuthCodeWithUser } from './data/auth-code.repository.js';
import { UserRepository } from './data/user.repository.js';
import { invalidCode } from './domain/auth-errors.js';
import type { SignedIn } from './domain/auth-results.js';
import { SessionService } from './session.service.js';

@Injectable()
export class SessionStarterService {
  constructor(
    private readonly users: UserRepository,
    private readonly codes: AuthCodeService,
    private readonly sessions: SessionService,
  ) {}

  // Consuming the code, creating the session and auditing the login commit together.
  startFromAcceptedCode(pending: AuthCodeWithUser, now: Date): Promise<SignedIn> {
    const { user } = pending;
    return this.users.runInTransaction(async (transaction) => {
      if (!(await this.codes.consume(pending.id, now, transaction))) {
        throw invalidCode(false);
      }
      const session = await this.sessions.createSession(user.id, now, transaction);
      await writeAuditLog(transaction, {
        actorUserId: user.id,
        action: 'auth.login',
        entity: 'user',
        entityId: user.id,
        after: { role: user.role },
      });
      return { session, user: { id: user.id, name: user.fullName, role: user.role } };
    });
  }
}
