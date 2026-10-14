import { Injectable, Logger } from '@nestjs/common';
import { AuthCodeService } from './auth-code.service.js';
import { CredentialsService } from './credentials.service.js';
import type { PendingLogin, SignedIn } from './domain/auth-results.js';
import { maskPhoneForDisplay } from './domain/masked-phone.js';
import { SessionStarterService } from './session-starter.service.js';

export interface CodeEntry {
  pendingToken: string;
  code: string;
}

@Injectable()
export class LoginService {
  private readonly logger = new Logger(LoginService.name);

  constructor(
    private readonly credentials: CredentialsService,
    private readonly codes: AuthCodeService,
    private readonly starter: SessionStarterService,
  ) {}

  async login(identifier: string, password: string, now = new Date()): Promise<PendingLogin> {
    const user = await this.credentials.verifyCredentials(identifier, password, now);
    const sent = await this.codes.issueAndSend(
      { userId: user.id, purpose: 'login', phone: user.phone },
      now,
    );
    this.warnWhenNotQueued(user.id, sent.delivered);
    return { pendingToken: sent.pendingToken, maskedPhone: maskPhoneForDisplay(user.phone) };
  }

  async resendCode(pendingToken: string, now = new Date()): Promise<{ maskedPhone: string }> {
    const pending = await this.codes.findPending(pendingToken, 'login', now);
    this.codes.assertResendAllowed(pending, now);
    const sent = await this.codes.issueAndSend(
      {
        userId: pending.userId,
        purpose: 'login',
        phone: pending.user.phone,
        resend: { pendingToken, replacing: pending },
      },
      now,
    );
    this.warnWhenNotQueued(pending.userId, sent.delivered);
    return { maskedPhone: maskPhoneForDisplay(pending.user.phone) };
  }

  async verifyCode(entry: CodeEntry, now = new Date()): Promise<SignedIn> {
    const pending = await this.codes.findPending(entry.pendingToken, 'login', now);
    const code = entry.code.replace(/\s+/g, '');
    await this.codes.assertCodeAccepted({ pending, pendingToken: entry.pendingToken, code }, now);
    return this.starter.startFromAcceptedCode(pending, now);
  }

  private warnWhenNotQueued(userId: string, delivered: boolean): void {
    if (!delivered) {
      this.logger.warn(`login userId=${userId} outcome=code_not_queued`);
    }
  }
}
