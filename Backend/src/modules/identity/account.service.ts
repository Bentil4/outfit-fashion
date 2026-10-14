import { Injectable } from '@nestjs/common';
import { writeAuditLog } from '../../shared/audit/index.js';
import type { SessionPrincipal } from '../../shared/http/index.js';
import { SessionRepository } from './data/session.repository.js';
import { UserRepository } from './data/user.repository.js';
import { notSignedIn } from './domain/access-errors.js';
import { passwordRuleViolated } from './domain/auth-errors.js';
import type { SessionUser } from './domain/auth-results.js';
import { PasswordService } from './password.service.js';

@Injectable()
export class AccountService {
  constructor(
    private readonly users: UserRepository,
    private readonly sessions: SessionRepository,
    private readonly passwords: PasswordService,
  ) {}

  async getSessionUser(userId: string): Promise<SessionUser> {
    const user = await this.users.findById(userId);
    if (!user) {
      throw notSignedIn();
    }
    return { id: user.id, name: user.fullName, role: user.role };
  }

  async signOut(principal: SessionPrincipal, now = new Date()): Promise<void> {
    await this.users.runInTransaction(async (transaction) => {
      await this.sessions.revokeById(principal.sessionId, now, transaction);
      await writeAuditLog(transaction, {
        actorUserId: principal.userId,
        action: 'auth.logout',
        entity: 'user',
        entityId: principal.userId,
        after: { sessionId: principal.sessionId },
      });
    });
  }

  async changePassword(principal: SessionPrincipal, newPassword: string): Promise<void> {
    const user = await this.users.findById(principal.userId);
    if (!user?.isActive) {
      throw notSignedIn();
    }
    const violation = await this.passwords.findViolation(newPassword, user.passwordHash);
    if (violation) {
      throw passwordRuleViolated(violation, this.passwords.minimumLength);
    }
    const passwordHash = await this.passwords.hashWithoutRules(newPassword);
    await this.users.runInTransaction(async (transaction) => {
      await this.users.replacePassword(user.id, passwordHash, transaction);
      await this.sessions.revokeOthersForUser(
        { userId: user.id, sessionId: principal.sessionId, now: new Date() },
        transaction,
      );
      await writeAuditLog(transaction, {
        actorUserId: user.id,
        action: 'auth.password_changed',
        entity: 'user',
        entityId: user.id,
        before: { wasForcedChange: user.mustChangePassword },
      });
    });
  }
}
