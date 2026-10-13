import { Injectable } from '@nestjs/common';
import argon2 from 'argon2';
import { AppConfigService } from '../../shared/config/index.js';
import { IdentityInputError } from './domain/identity-input-error.js';

@Injectable()
export class PasswordService {
  constructor(private readonly config: AppConfigService) {}

  hashNewPassword(password: string): Promise<string> {
    const minimum = this.config.values.auth.passwordMinLength;
    if (password.length < minimum) {
      throw new IdentityInputError(`The password must be at least ${minimum} characters.`);
    }
    return this.hashWithoutRules(password);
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
