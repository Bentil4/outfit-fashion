import { Injectable } from '@nestjs/common';
import { AppConfigService } from '../../shared/config/index.js';
import { AuthCodeService } from './auth-code.service.js';
import type { AuthCodeWithUser } from './data/auth-code.repository.js';
import { AnonymousLockout } from './domain/anonymous-lockout.js';
import { invalidCode } from './domain/auth-errors.js';
import { normalisedIdentifierKey, parseIdentifier } from './domain/identifier.js';

export interface ResetCodeEntry {
  identifier: string;
  code: string;
}

// Unknown and code-less identifiers fail through a counter that follows the same attempt limit
// as a real code, so the sequence of replies never shows whether an account has a code.
@Injectable()
export class ResetCodeService {
  private readonly failures: AnonymousLockout;

  constructor(
    private readonly codes: AuthCodeService,
    config: AppConfigService,
  ) {
    const { codeMaxAttempts, codeExpiryMinutes } = config.values.auth;
    this.failures = new AnonymousLockout({
      threshold: codeMaxAttempts,
      durationMinutes: codeExpiryMinutes,
    });
  }

  async acceptCode(entry: ResetCodeEntry, now: Date): Promise<AuthCodeWithUser> {
    const parsed = parseIdentifier(entry.identifier);
    const pending = parsed && (await this.codes.findActiveReset(parsed));
    if (!pending) {
      throw this.failWithoutCode(entry.identifier, now);
    }
    const code = entry.code.replace(/\s+/g, '');
    try {
      await this.codes.assertCodeAccepted({ pending, pendingToken: pending.user.id, code }, now);
    } catch (error) {
      this.failures.recordFailure(normalisedIdentifierKey(entry.identifier), now);
      throw error;
    }
    return pending;
  }

  refundAttempt(codeId: string): Promise<void> {
    return this.codes.refundAttempt(codeId);
  }

  forgetFailures(identifier: string): void {
    this.failures.clear(normalisedIdentifierKey(identifier));
  }

  private failWithoutCode(identifier: string, now: Date) {
    const key = normalisedIdentifierKey(identifier);
    this.failures.recordFailure(key, now);
    return invalidCode(this.failures.isLocked(key, now));
  }
}
