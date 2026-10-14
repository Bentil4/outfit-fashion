import { Injectable } from '@nestjs/common';
import { AuthCodeService } from './auth-code.service.js';
import { invalidCode, passwordRuleViolated } from './domain/auth-errors.js';
import { parseIdentifier } from './domain/identifier.js';
import { PasswordReplacementService } from './password-replacement.service.js';
import { PasswordService } from './password.service.js';

export interface PasswordResetEntry {
  identifier: string;
  code: string;
  newPassword: string;
}

@Injectable()
export class PasswordResetService {
  constructor(
    private readonly codes: AuthCodeService,
    private readonly passwords: PasswordService,
    private readonly replacement: PasswordReplacementService,
  ) {}

  async resetPassword(entry: PasswordResetEntry, now = new Date()): Promise<void> {
    const parsed = parseIdentifier(entry.identifier);
    const pending = parsed && (await this.codes.findActiveReset(parsed));
    if (!pending) {
      throw invalidCode(true);
    }
    const { user } = pending;
    const code = entry.code.replace(/\s+/g, '');
    await this.codes.assertCodeAccepted({ pending, pendingToken: user.id, code }, now);
    const violation = await this.passwords.findViolation(entry.newPassword, user.passwordHash);
    if (violation) {
      throw passwordRuleViolated(violation, this.passwords.minimumLength);
    }
    const passwordHash = await this.passwords.hashWithoutRules(entry.newPassword);
    await this.replacement.replaceAndEndSessions({ user, codeId: pending.id, passwordHash, now });
  }
}
