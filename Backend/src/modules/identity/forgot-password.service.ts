import { Injectable, Logger } from '@nestjs/common';
import { AuthCodeService } from './auth-code.service.js';
import { UserRepository } from './data/user.repository.js';
import { parseIdentifier } from './domain/identifier.js';
import { FORGOT_MINIMUM_RESPONSE_MS, waitUntilElapsed } from './domain/response-timing.js';
import { ResetRequestThrottle } from './reset-request-throttle.js';

@Injectable()
export class ForgotPasswordService {
  private readonly logger = new Logger(ForgotPasswordService.name);

  constructor(
    private readonly users: UserRepository,
    private readonly codes: AuthCodeService,
    private readonly throttle: ResetRequestThrottle,
  ) {}

  // Every outcome, including a failed send, looks the same to the caller.
  async requestReset(identifier: string, now = new Date()): Promise<void> {
    const startedAt = Date.now();
    this.throttle.assertAllowed(identifier);
    await this.sendCodeToActiveUser(identifier, now);
    await waitUntilElapsed(startedAt, FORGOT_MINIMUM_RESPONSE_MS);
  }

  private async sendCodeToActiveUser(identifier: string, now: Date): Promise<void> {
    const parsed = parseIdentifier(identifier);
    const user = parsed ? await this.users.findByIdentifier(parsed) : null;
    if (!user?.isActive) {
      return;
    }
    try {
      await this.codes.issueAndSend(
        { userId: user.id, purpose: 'reset', phone: user.phone, codeKey: user.id },
        now,
      );
    } catch {
      this.logger.error(`reset userId=${user.id} outcome=code_not_sent`);
    }
  }
}
