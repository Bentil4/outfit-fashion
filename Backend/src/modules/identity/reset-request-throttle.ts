import { createHash } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { AppConfigService } from '../../shared/config/index.js';
import { FixedWindowRateLimiter } from '../../shared/rate-limit/index.js';
import { tooManyRequests } from './domain/auth-errors.js';
import { normalisedIdentifierKey } from './domain/identifier.js';

// Counts requests per identifier however it is written, so one phone cannot be flooded with codes.
@Injectable()
export class ResetRequestThrottle {
  private readonly limiter: FixedWindowRateLimiter;

  constructor(config: AppConfigService) {
    this.limiter = new FixedWindowRateLimiter(config.values.auth.resetRequestRateLimit);
  }

  assertAllowed(identifier: string): void {
    const key = normalisedIdentifierKey(identifier);
    if (!this.limiter.isAllowed(createHash('sha256').update(key).digest('hex'))) {
      throw tooManyRequests();
    }
  }
}
