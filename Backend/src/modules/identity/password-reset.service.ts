import { Injectable } from '@nestjs/common';
import { passwordRuleViolated } from './domain/auth-errors.js';
import { PasswordReplacementService } from './password-replacement.service.js';
import { PasswordService } from './password.service.js';
import { ResetCodeService } from './reset-code.service.js';

export interface PasswordResetEntry {
  identifier: string;
  code: string;
  newPassword: string;
}

@Injectable()
export class PasswordResetService {
  constructor(
    private readonly resetCodes: ResetCodeService,
    private readonly passwords: PasswordService,
    private readonly replacement: PasswordReplacementService,
  ) {}

  async resetPassword(entry: PasswordResetEntry, now = new Date()): Promise<void> {
    const pending = await this.resetCodes.acceptCode(entry, now);
    const { user } = pending;
    const violation = await this.passwords.findViolation(entry.newPassword, user.passwordHash);
    if (violation) {
      await this.resetCodes.refundAttempt(pending.id);
      throw passwordRuleViolated(violation, this.passwords.minimumLength);
    }
    const passwordHash = await this.passwords.hashWithoutRules(entry.newPassword);
    await this.replacement.replaceAndEndSessions({ user, codeId: pending.id, passwordHash, now });
    this.resetCodes.forgetFailures(entry.identifier);
  }
}
