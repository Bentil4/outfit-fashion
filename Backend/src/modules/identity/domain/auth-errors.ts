import { HttpStatus } from '@nestjs/common';
import { AppException } from '../../../shared/errors/index.js';
import { describeViolation } from './password-rules.js';
import type { PasswordRuleViolation } from './password-rules.js';

export class AuthCodeConflictError extends Error {
  constructor() {
    super('The active code was replaced by another request.');
    this.name = 'AuthCodeConflictError';
  }
}

export function accountLocked(lockoutMinutes: number): AppException {
  return new AppException({
    status: HttpStatus.UNAUTHORIZED,
    code: 'account_locked',
    message: `Too many tries. Wait ${lockoutMinutes} minutes or call the owner.`,
  });
}

export function invalidCode(restartRequired: boolean): AppException {
  return new AppException({
    status: HttpStatus.UNAUTHORIZED,
    code: 'invalid_code',
    message: 'That code is not right.',
    details: restartRequired ? { restartRequired: true } : undefined,
  });
}

export function loginExpired(): AppException {
  return new AppException({
    status: HttpStatus.UNAUTHORIZED,
    code: 'login_expired',
    message: 'Your sign-in timed out. Sign in again.',
  });
}

export function resendTooSoon(retryAfterSeconds: number): AppException {
  return new AppException({
    status: HttpStatus.TOO_MANY_REQUESTS,
    code: 'resend_too_soon',
    message: 'Wait a moment before asking for another code.',
    details: { retryAfterSeconds },
  });
}

export function codeNotSent(): AppException {
  return new AppException({
    status: HttpStatus.SERVICE_UNAVAILABLE,
    code: 'code_not_sent',
    message: 'We could not send a code. Try again in a moment.',
  });
}

export function tooManyRequests(): AppException {
  return new AppException({
    status: HttpStatus.TOO_MANY_REQUESTS,
    code: 'rate_limited',
    message: 'Too many requests. Try again in a few minutes.',
  });
}

export function passwordChangeRequired(): AppException {
  return new AppException({
    status: HttpStatus.FORBIDDEN,
    code: 'password_change_required',
    message: 'Choose a new password before you continue.',
  });
}

export function passwordRuleViolated(
  violation: PasswordRuleViolation,
  minimumLength: number,
): AppException {
  return new AppException({
    status: HttpStatus.BAD_REQUEST,
    code: 'password_rule_violated',
    message: describeViolation(violation, minimumLength),
    details: { field: 'newPassword', rule: violation },
  });
}
