import { Injectable } from '@nestjs/common';
import { AppConfigService } from '../../shared/config/index.js';
import type { DatabaseClient } from '../../shared/database/index.js';
import { generateUuidV7 } from '../../shared/ids/index.js';
import type { SessionPrincipal } from '../../shared/http/index.js';
import { SessionRepository } from './data/session.repository.js';
import type { SessionWithUser } from './data/session.repository.js';
import { generateSessionToken, hashSessionToken } from './domain/session-token.js';

export interface CreatedSession {
  token: string;
  expiresAt: Date;
}

const MILLISECONDS_PER_MINUTE = 60_000;

@Injectable()
export class SessionService {
  constructor(
    private readonly sessions: SessionRepository,
    private readonly config: AppConfigService,
  ) {}

  async createSession(
    userId: string,
    now: Date = new Date(),
    db?: DatabaseClient,
  ): Promise<CreatedSession> {
    const token = generateSessionToken();
    const lifetimeMilliseconds =
      this.config.values.auth.sessionLifetimeMinutes * MILLISECONDS_PER_MINUTE;
    const expiresAt = new Date(now.getTime() + lifetimeMilliseconds);
    await this.sessions.create(
      { id: generateUuidV7(), userId, tokenHash: hashSessionToken(token), expiresAt },
      db,
    );
    return { token, expiresAt };
  }

  async resolveSession(token: string, now: Date = new Date()): Promise<SessionPrincipal | null> {
    const session = await this.sessions.findByTokenHash(hashSessionToken(token));
    if (!session || !isUsable(session, now)) {
      return null;
    }
    return {
      sessionId: session.id,
      userId: session.userId,
      role: session.user.role,
      mustChangePassword: session.user.mustChangePassword,
    };
  }

  revokeSession(token: string, now: Date = new Date()): Promise<void> {
    return this.sessions.revokeByTokenHash(hashSessionToken(token), now);
  }
}

function isUsable(session: SessionWithUser, now: Date): boolean {
  return session.revokedAt === null && session.expiresAt > now && session.user.isActive;
}
