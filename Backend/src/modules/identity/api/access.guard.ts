import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import {
  ALLOWED_ROLES_KEY,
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
import { readSessionToken } from './session-cookie.js';

@Injectable()
export class AccessGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly sessions: SessionService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const targets = [context.getHandler(), context.getClass()];
    const handlerRestrictsRoles = this.reflector.get(ALLOWED_ROLES_KEY, context.getHandler());
    if (
      !handlerRestrictsRoles &&
      this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, targets)
    ) {
      return true;
    }
    const allowedRoles = this.reflector.getAllAndOverride<AppRole[] | undefined>(
      ALLOWED_ROLES_KEY,
      targets,
    );
    if (!allowedRoles) {
      throw accessDenied('route_not_declared');
    }
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const principal = await this.authenticate(request);
    this.authorise(request, principal, allowedRoles);
    request.principal = principal;
    return true;
  }

  private async authenticate(request: AuthenticatedRequest): Promise<SessionPrincipal> {
    const token = readSessionToken(request);
    const principal = token ? await this.sessions.resolveSession(token) : null;
    if (!principal) {
      throw notSignedIn();
    }
    return principal;
  }

  private authorise(
    request: AuthenticatedRequest,
    principal: SessionPrincipal,
    allowedRoles: AppRole[],
  ): void {
    if (isCsrfHeaderMissing(request)) {
      throw accessDenied('csrf_header_missing');
    }
    if (!allowedRoles.includes(principal.role)) {
      throw accessDenied('forbidden');
    }
  }
}
