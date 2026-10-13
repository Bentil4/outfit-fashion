import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import {
  ALLOWED_ROLES_KEY,
  ALLOW_PASSWORD_CHANGE_KEY,
  IS_PUBLIC_KEY,
  isCsrfHeaderMissing,
} from '../../../shared/http/index.js';
import type {
  AppRole,
  AuthenticatedRequest,
  SessionPrincipal,
} from '../../../shared/http/index.js';
import { SessionService } from '../session.service.js';
import { accessDenied, notSignedIn } from '../domain/access-errors.js';
import { passwordChangeRequired } from '../domain/auth-errors.js';
import { readSessionToken } from './session-cookie.js';

type MetadataTargets = [
  ReturnType<ExecutionContext['getHandler']>,
  ReturnType<ExecutionContext['getClass']>,
];

@Injectable()
export class AccessGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly sessions: SessionService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    if (this.isPublic(context)) {
      assertCsrfHeader(request);
      return true;
    }
    const allowedRoles = this.reflector.getAllAndOverride<AppRole[] | undefined>(
      ALLOWED_ROLES_KEY,
      this.targets(context),
    );
    if (!allowedRoles) {
      throw accessDenied('route_not_declared');
    }
    const principal = await this.authenticate(request);
    assertCsrfHeader(request);
    this.assertPasswordIsNotPending(context, principal);
    if (!allowedRoles.includes(principal.role)) {
      throw accessDenied('forbidden');
    }
    request.principal = principal;
    return true;
  }

  private targets(context: ExecutionContext): MetadataTargets {
    return [context.getHandler(), context.getClass()];
  }

  private isPublic(context: ExecutionContext): boolean {
    const handlerRestrictsRoles = this.reflector.get(ALLOWED_ROLES_KEY, context.getHandler());
    return (
      !handlerRestrictsRoles &&
      Boolean(this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, this.targets(context)))
    );
  }

  private async authenticate(request: AuthenticatedRequest): Promise<SessionPrincipal> {
    const token = readSessionToken(request);
    const principal = token ? await this.sessions.resolveSession(token) : null;
    if (!principal) {
      throw notSignedIn();
    }
    return principal;
  }

  private assertPasswordIsNotPending(context: ExecutionContext, principal: SessionPrincipal): void {
    const allowed = this.reflector.getAllAndOverride<boolean>(
      ALLOW_PASSWORD_CHANGE_KEY,
      this.targets(context),
    );
    if (principal.mustChangePassword && !allowed) {
      throw passwordChangeRequired();
    }
  }
}

function assertCsrfHeader(request: AuthenticatedRequest): void {
  if (isCsrfHeaderMissing(request)) {
    throw accessDenied('csrf_header_missing');
  }
}
