import {
  CanActivate,
  ExecutionContext,
  Injectable,
  SetMetadata,
  UseGuards,
  applyDecorators,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request } from 'express';
import { AppConfigService } from '../../../shared/config/index.js';
import { FixedWindowRateLimiter } from '../../../shared/rate-limit/index.js';
import { tooManyRequests } from '../domain/auth-errors.js';

const RATE_LIMIT_ENDPOINT_KEY = 'identity:rate-limited-endpoint';

@Injectable()
export class RateLimitGuard implements CanActivate {
  private readonly limiter: FixedWindowRateLimiter;

  constructor(
    private readonly reflector: Reflector,
    config: AppConfigService,
  ) {
    this.limiter = new FixedWindowRateLimiter(config.values.auth.loginRateLimit);
  }

  canActivate(context: ExecutionContext): boolean {
    const endpoint = this.reflector.get<string>(RATE_LIMIT_ENDPOINT_KEY, context.getHandler());
    const request = context.switchToHttp().getRequest<Request>();
    if (!this.limiter.isAllowed(`${endpoint}:${request.ip ?? 'unknown'}`)) {
      throw tooManyRequests();
    }
    return true;
  }
}

export function RateLimitedPerIp(endpoint: string): MethodDecorator {
  return applyDecorators(SetMetadata(RATE_LIMIT_ENDPOINT_KEY, endpoint), UseGuards(RateLimitGuard));
}
