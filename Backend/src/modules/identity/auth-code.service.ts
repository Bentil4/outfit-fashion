import { Injectable } from '@nestjs/common';
import type { AuthCodePurpose } from '../../generated/prisma/client.js';
import { AppConfigService } from '../../shared/config/index.js';
import { NotificationsService } from '../notifications/index.js';
import type { DatabaseClient } from '../../shared/database/index.js';
import { generateUuidV7 } from '../../shared/ids/index.js';
import { AuthCodeRepository } from './data/auth-code.repository.js';
import type { AuthCodeWithUser } from './data/auth-code.repository.js';
import {
  addMinutes,
  codeMatchesHash,
  generateCode,
  hashCode,
  secondsUntilResendAllowed,
} from './domain/auth-code.js';
import {
  AuthCodeConflictError,
  codeNotSent,
  invalidCode,
  loginExpired,
  resendTooSoon,
} from './domain/auth-errors.js';
import type { UserIdentifier } from './domain/identifier.js';
import { generateSessionToken, hashSessionToken } from './domain/session-token.js';

export interface IssuedCode {
  code: string;
  pendingToken: string;
}

export interface IssueRequest {
  userId: string;
  purpose: AuthCodePurpose;
  // Reset codes have no client-held token, so the user id keys their hash instead.
  codeKey?: string;
  // Keeps the same pending token when a code is resent.
  resend?: { pendingToken: string; replacing: AuthCodeWithUser };
}

export interface CodeSubmission {
  pending: AuthCodeWithUser;
  pendingToken: string;
  code: string;
}

@Injectable()
export class AuthCodeService {
  constructor(
    private readonly codes: AuthCodeRepository,
    private readonly config: AppConfigService,
    private readonly notifications: NotificationsService,
  ) {}

  async issue(request: IssueRequest, now: Date = new Date()): Promise<IssuedCode> {
    const pendingToken = request.resend?.pendingToken ?? generateSessionToken();
    const code = generateCode();
    await this.storeReplacing(request, { code, pendingToken }, now);
    return { code, pendingToken };
  }

  async issueAndSend(
    request: IssueRequest & { phone: string },
    now: Date = new Date(),
  ): Promise<{ pendingToken: string }> {
    const { code, pendingToken } = await this.issue(request, now);
    const template = request.purpose === 'login' ? 'auth.login-code' : 'auth.reset-code';
    const result = await this.notifications.send(template, { phone: request.phone }, { code });
    if (!result.queued) {
      await this.codes.deleteByPendingTokenHash(hashSessionToken(pendingToken));
      throw codeNotSent();
    }
    return { pendingToken };
  }

  findActiveReset(identifier: UserIdentifier): Promise<AuthCodeWithUser | null> {
    return this.codes.findActiveResetForUser(identifier);
  }

  async findPending(
    pendingToken: string,
    purpose: AuthCodePurpose,
    now: Date = new Date(),
  ): Promise<AuthCodeWithUser> {
    const pending = await this.codes.findByPendingTokenHash(hashSessionToken(pendingToken));
    const lifetimeEnd = pending && addMinutes(pending.loginStartedAt, this.pendingMinutes);
    if (!pending || !lifetimeEnd || !isUsablePending({ pending, purpose, lifetimeEnd, now })) {
      throw loginExpired();
    }
    return pending;
  }

  assertResendAllowed(pending: AuthCodeWithUser, now: Date): void {
    const retryAfterSeconds = secondsUntilResendAllowed({
      codeCreatedAt: pending.createdAt,
      now,
      cooldownSeconds: this.config.values.auth.codeResendCooldownSeconds,
    });
    if (retryAfterSeconds > 0) {
      throw resendTooSoon(retryAfterSeconds);
    }
  }

  async assertCodeAccepted(submission: CodeSubmission, now: Date): Promise<void> {
    const { codeMaxAttempts } = this.config.values.auth;
    const attempt = await this.codes.recordAttempt(submission.pending.id, codeMaxAttempts);
    if (!attempt) {
      throw submission.pending.purpose === 'reset' ? invalidCode(true) : loginExpired();
    }
    const correct = codeMatchesHash({
      code: submission.code,
      pendingToken: submission.pendingToken,
      hash: submission.pending.codeHash,
    });
    if (correct && submission.pending.expiresAt > now) {
      return;
    }
    const limitReached = attempt.attempts >= codeMaxAttempts;
    if (limitReached) {
      await this.codes.deleteById(attempt.id);
    }
    throw invalidCode(limitReached);
  }

  // A correct code that met a weak password must not wear down the attempt limit.
  refundAttempt(id: string): Promise<void> {
    return this.codes.refundAttempt(id);
  }

  consume(id: string, now: Date, db: DatabaseClient): Promise<boolean> {
    return this.codes.consume(id, now, db);
  }

  private get pendingMinutes(): number {
    return this.config.values.auth.pendingLoginMinutes;
  }

  private async storeReplacing(
    request: IssueRequest,
    issued: IssuedCode,
    now: Date,
  ): Promise<void> {
    try {
      await this.codes.replaceActive(
        {
          id: generateUuidV7(),
          userId: request.userId,
          purpose: request.purpose,
          codeHash: hashCode(issued.code, request.codeKey ?? issued.pendingToken),
          pendingTokenHash: hashSessionToken(issued.pendingToken),
          expiresAt: addMinutes(now, this.config.values.auth.codeExpiryMinutes),
          loginStartedAt: request.resend?.replacing.loginStartedAt ?? now,
        },
        request.resend?.replacing.id,
      );
    } catch (error) {
      throw error instanceof AuthCodeConflictError
        ? resendTooSoon(this.config.values.auth.codeResendCooldownSeconds)
        : error;
    }
  }
}

function isUsablePending(input: {
  pending: AuthCodeWithUser;
  purpose: AuthCodePurpose;
  lifetimeEnd: Date;
  now: Date;
}): boolean {
  const { pending, purpose, lifetimeEnd, now } = input;
  return (
    pending.purpose === purpose &&
    pending.consumedAt === null &&
    pending.user.isActive &&
    lifetimeEnd > now
  );
}
