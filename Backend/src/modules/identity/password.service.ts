import { Injectable } from '@nestjs/common';
import argon2 from 'argon2';
import { AppConfigService } from '../../shared/config/index.js';
import { IdentityInputError } from './domain/identity-input-error.js';
import { describeViolation, findLengthViolation } from './domain/password-rules.js';
import type { PasswordRuleViolation } from './domain/password-rules.js';

@Injectable()
export class PasswordService {
  constructor(private readonly config: AppConfigService) {}

  get minimumLength(): number {
    return this.config.values.auth.passwordMinLength;
  }

  hashNewPassword(password: string): Promise<string> {
    const minimum = this.config.values.auth.passwordMinLength;
    const violation = findLengthViolation(password, minimum);
    if (violation) {
      throw new IdentityInputError(describeViolation(violation, minimum));
    }
    return this.hashWithoutRules(password);
  }

  // The one password-rule check for reset, forced change and staff creation.
  async findViolation(
    password: string,
    currentPasswordHash?: string,
  ): Promise<PasswordRuleViolation | null> {
    const lengthViolation = findLengthViolation(
      password,
      this.config.values.auth.passwordMinLength,
    );
    if (lengthViolation) {
      return lengthViolation;
    }
    const sameAsCurrent = currentPasswordHash && (await this.verify(currentPasswordHash, password));
    return sameAsCurrent ? 'same_as_current' : null;
  }

  hashWithoutRules(password: string): Promise<string> {
    return argon2.hash(password, { type: argon2.argon2id });
  }

  async verify(passwordHash: string, password: string): Promise<boolean> {
    try {
      return await argon2.verify(passwordHash, password);
    } catch {
      return false;
    }
  }
}
