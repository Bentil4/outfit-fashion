import { Injectable } from '@nestjs/common';
import { Prisma } from '../../../generated/prisma/client.js';
import type { AuthCode, AuthCodePurpose, User } from '../../../generated/prisma/client.js';
import type { DatabaseClient } from '../../../shared/database/index.js';
import { PrismaService } from '../../../shared/database/index.js';
import { AuthCodeConflictError } from '../domain/auth-errors.js';
import type { UserIdentifier } from '../domain/identifier.js';

export interface NewAuthCode {
  id: string;
  userId: string;
  purpose: AuthCodePurpose;
  codeHash: string;
  pendingTokenHash: string;
  expiresAt: Date;
  loginStartedAt: Date;
}

export type AuthCodeWithUser = AuthCode & { user: User };

@Injectable()
export class AuthCodeRepository {
  constructor(private readonly prisma: PrismaService) {}

  findByPendingTokenHash(pendingTokenHash: string): Promise<AuthCodeWithUser | null> {
    return this.prisma.authCode.findUnique({
      where: { pendingTokenHash },
      include: { user: true },
    });
  }

  findActiveResetForUser(identifier: UserIdentifier): Promise<AuthCodeWithUser | null> {
    return this.prisma.authCode.findFirst({
      where: { purpose: 'reset', consumedAt: null, user: { ...identifier, isActive: true } },
      include: { user: true },
    });
  }

  // Passing the code being replaced makes two parallel resends fight over one row.
  async replaceActive(data: NewAuthCode, replacingId?: string): Promise<void> {
    try {
      await this.prisma.$transaction(async (transaction) => {
        await this.deletePrevious(transaction, data, replacingId);
        await transaction.authCode.create({ data });
      });
    } catch (error) {
      throw isUniqueViolation(error) ? new AuthCodeConflictError() : error;
    }
  }

  // Reserves one guess before the comparison so parallel guesses cannot exceed the limit.
  async recordAttempt(id: string, maxAttempts: number): Promise<AuthCode | null> {
    try {
      return await this.prisma.authCode.update({
        where: { id, consumedAt: null, attempts: { lt: maxAttempts } },
        data: { attempts: { increment: 1 } },
      });
    } catch (error) {
      if (isRecordNotFound(error)) {
        return null;
      }
      throw error;
    }
  }

  async refundAttempt(id: string): Promise<void> {
    await this.prisma.authCode.updateMany({
      where: { id, consumedAt: null, attempts: { gt: 0 } },
      data: { attempts: { decrement: 1 } },
    });
  }

  async deleteById(id: string): Promise<void> {
    await this.prisma.authCode.deleteMany({ where: { id } });
  }

  async deleteByPendingTokenHash(pendingTokenHash: string): Promise<void> {
    await this.prisma.authCode.deleteMany({ where: { pendingTokenHash } });
  }

  async consume(id: string, now: Date, db: DatabaseClient): Promise<boolean> {
    const result = await db.authCode.updateMany({
      where: { id, consumedAt: null },
      data: { consumedAt: now },
    });
    return result.count === 1;
  }

  private async deletePrevious(
    transaction: DatabaseClient,
    data: NewAuthCode,
    replacingId?: string,
  ): Promise<void> {
    const where = replacingId
      ? { id: replacingId, consumedAt: null }
      : { userId: data.userId, purpose: data.purpose, consumedAt: null };
    const deleted = await transaction.authCode.deleteMany({ where });
    if (replacingId && deleted.count !== 1) {
      throw new AuthCodeConflictError();
    }
  }
}

function isUniqueViolation(error: unknown): boolean {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002';
}

function isRecordNotFound(error: unknown): boolean {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025';
}
