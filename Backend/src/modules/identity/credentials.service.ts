import { randomBytes } from 'node:crypto';
import { Injectable, Logger } from '@nestjs/common';
import type { User } from '../../generated/prisma/client.js';
import { AppConfigService } from '../../shared/config/index.js';
import { UserRepository } from './data/user.repository.js';
import { invalidCredentials } from './domain/access-errors.js';
import { AnonymousLockout } from './domain/anonymous-lockout.js';
import { accountLocked } from './domain/auth-errors.js';
import { parseIdentifier } from './domain/identifier.js';
import { hasExpiredLock, isLocked, lockedUntilAfterFailure } from './domain/lockout-policy.js';
import { PasswordService } from './password.service.js';

@Injectable()
export class CredentialsService {
  private readonly logger = new Logger(CredentialsService.name);
  // Verified when the account is unknown so response time does not reveal whether it exists.
  private readonly decoyHash: Promise<string>;
  private readonly unknownLockout: AnonymousLockout;

  constructor(
    private readonly users: UserRepository,
    private readonly passwords: PasswordService,
    private readonly config: AppConfigService,
  ) {
    const { lockoutThreshold, lockoutMinutes } = config.values.auth;
    this.unknownLockout = new AnonymousLockout({
      threshold: lockoutThreshold,
      durationMinutes: lockoutMinutes,
    });
    this.decoyHash = passwords.hashWithoutRules(randomBytes(16).toString('hex'));
  }

  async verifyCredentials(identifier: string, password: string, now = new Date()): Promise<User> {
    const user = await this.findUsableUser(identifier, now);
    if (!user) {
      throw await this.failWithoutAccount(identifier, password, now);
    }
    if (!(await this.passwords.verify(user.passwordHash, password))) {
      await this.recordFailedAttempt(user, now);
      throw this.failLogin(user.id);
    }
    await this.clearFailures(user);
    this.logger.log(`login userId=${user.id} outcome=password_accepted`);
    return user;
  }

  private async failWithoutAccount(
    identifier: string,
    password: string,
    now: Date,
  ): Promise<Error> {
    const key = JSON.stringify(parseIdentifier(identifier) ?? identifier.trim().toLowerCase());
    if (this.unknownLockout.isLocked(key, now)) {
      throw accountLocked(this.config.values.auth.lockoutMinutes);
    }
    await this.passwords.verify(await this.decoyHash, password);
    this.unknownLockout.recordFailure(key, now);
    return this.failLogin(null);
  }

  private async findUsableUser(identifier: string, now: Date): Promise<User | null> {
    const parsed = parseIdentifier(identifier);
    const user = parsed ? await this.users.findByIdentifier(parsed) : null;
    if (!user || !user.isActive) {
      return null;
    }
    if (isLocked(user, now)) {
      this.logger.warn(`login userId=${user.id} outcome=locked`);
      throw accountLocked(this.config.values.auth.lockoutMinutes);
    }
    if (hasExpiredLock(user, now)) {
      await this.users.clearLockout(user.id);
      return { ...user, failedLoginCount: 0, lockedUntil: null };
    }
    return user;
  }

  private async recordFailedAttempt(user: User, now: Date): Promise<void> {
    const failures = await this.users.incrementFailedLogins(user.id);
    const { lockoutThreshold, lockoutMinutes } = this.config.values.auth;
    const lockedUntil = lockedUntilAfterFailure(failures, now, {
      threshold: lockoutThreshold,
      durationMinutes: lockoutMinutes,
    });
    if (lockedUntil) {
      await this.users.setLockedUntil(user.id, lockedUntil);
    }
  }

  private async clearFailures(user: User): Promise<void> {
    if (user.failedLoginCount > 0) {
      await this.users.clearLockout(user.id);
    }
  }

  private failLogin(userId: string | null, outcome = 'failed') {
    this.logger.warn(`login userId=${userId ?? 'unknown'} outcome=${outcome}`);
    return invalidCredentials();
  }
}
