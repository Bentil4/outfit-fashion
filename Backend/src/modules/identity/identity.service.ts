import { Injectable } from '@nestjs/common';
import type { User } from '../../generated/prisma/client.js';
import type { SessionPrincipal } from '../../shared/http/index.js';
import { CredentialsService } from './credentials.service.js';
import { SessionService } from './session.service.js';
import type { CreatedSession } from './session.service.js';

@Injectable()
export class IdentityService {
  constructor(
    private readonly credentials: CredentialsService,
    private readonly sessions: SessionService,
  ) {}

  verifyCredentials(identifier: string, password: string): Promise<User> {
    return this.credentials.verifyCredentials(identifier, password);
  }

  createSession(userId: string): Promise<CreatedSession> {
    return this.sessions.createSession(userId);
  }

  resolveSession(token: string): Promise<SessionPrincipal | null> {
    return this.sessions.resolveSession(token);
  }

  revokeSession(token: string): Promise<void> {
    return this.sessions.revokeSession(token);
  }
}
