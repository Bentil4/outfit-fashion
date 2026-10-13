import { Injectable } from '@nestjs/common';
import type { User, UserRole } from '../../../generated/prisma/client.js';
import type { DatabaseClient } from '../../../shared/database/index.js';
import { PrismaService } from '../../../shared/database/index.js';
import type { UserIdentifier } from '../domain/identifier.js';

export interface NewUser {
  id: string;
  fullName: string;
  email: string | null;
  phone: string;
  passwordHash: string;
  role: UserRole;
}

@Injectable()
export class UserRepository {
  constructor(private readonly prisma: PrismaService) {}

  runInTransaction<T>(work: (transaction: DatabaseClient) => Promise<T>): Promise<T> {
    return this.prisma.$transaction(work);
  }

  findById(id: string): Promise<User | null> {
    return this.prisma.user.findUnique({ where: { id } });
  }

  findByIdentifier(identifier: UserIdentifier): Promise<User | null> {
    return this.prisma.user.findUnique({ where: identifier });
  }

  async hasAnyAdmin(): Promise<boolean> {
    return (await this.prisma.user.count({ where: { role: 'admin' } })) > 0;
  }

  create(data: NewUser, db: DatabaseClient = this.prisma): Promise<User> {
    return db.user.create({ data });
  }

  async replacePassword(
    userId: string,
    passwordHash: string,
    db: DatabaseClient = this.prisma,
  ): Promise<void> {
    await db.user.update({
      where: { id: userId },
      data: { passwordHash, mustChangePassword: false, failedLoginCount: 0, lockedUntil: null },
    });
  }

  async incrementFailedLogins(userId: string): Promise<number> {
    const user = await this.prisma.user.update({
      where: { id: userId },
      data: { failedLoginCount: { increment: 1 } },
      select: { failedLoginCount: true },
    });
    return user.failedLoginCount;
  }

  async setLockedUntil(userId: string, lockedUntil: Date): Promise<void> {
    await this.prisma.user.update({ where: { id: userId }, data: { lockedUntil } });
  }

  async clearLockout(userId: string): Promise<void> {
    await this.prisma.user.update({
      where: { id: userId },
      data: { failedLoginCount: 0, lockedUntil: null },
    });
  }
}
