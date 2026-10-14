import { Injectable } from '@nestjs/common';
import type { Session, User } from '../../../generated/prisma/client.js';
import type { DatabaseClient } from '../../../shared/database/index.js';
import { PrismaService } from '../../../shared/database/index.js';

export interface NewSession {
  id: string;
  userId: string;
  tokenHash: string;
  expiresAt: Date;
}

export type SessionWithUser = Session & { user: User };

@Injectable()
export class SessionRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: NewSession, db: DatabaseClient = this.prisma): Promise<void> {
    await db.session.create({ data });
  }

  findByTokenHash(tokenHash: string): Promise<SessionWithUser | null> {
    return this.prisma.session.findUnique({ where: { tokenHash }, include: { user: true } });
  }

  async revokeByTokenHash(tokenHash: string, now: Date): Promise<void> {
    await this.prisma.session.updateMany({
      where: { tokenHash, revokedAt: null },
      data: { revokedAt: now },
    });
  }

  async revokeById(id: string, now: Date, db: DatabaseClient = this.prisma): Promise<void> {
    await db.session.updateMany({ where: { id, revokedAt: null }, data: { revokedAt: now } });
  }

  async revokeAllForUser(
    userId: string,
    now: Date,
    db: DatabaseClient = this.prisma,
  ): Promise<number> {
    const result = await db.session.updateMany({
      where: { userId, revokedAt: null },
      data: { revokedAt: now },
    });
    return result.count;
  }

  async revokeOthersForUser(
    keep: { userId: string; sessionId: string; now: Date },
    db: DatabaseClient = this.prisma,
  ): Promise<void> {
    await db.session.updateMany({
      where: { userId: keep.userId, revokedAt: null, id: { not: keep.sessionId } },
      data: { revokedAt: keep.now },
    });
  }
}
