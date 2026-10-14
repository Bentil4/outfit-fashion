import { randomInt } from 'node:crypto';
import type { INestApplication } from '@nestjs/common';
import type { User, UserRole } from '../../src/generated/prisma/client.js';
import { PrismaService } from '../../src/shared/database/index.js';
import { PasswordService } from '../../src/modules/identity/password.service.js';
import { generateUuidV7 } from '../../src/shared/ids/index.js';

export const TEST_PASSWORD = 'correct horse battery staple';

export function randomGhanaPhone(): string {
  return `+23324${randomInt(1_000_000, 9_999_999)}`;
}

export async function createUser(
  app: INestApplication,
  overrides: { role?: UserRole; isActive?: boolean; mustChangePassword?: boolean } = {},
): Promise<User> {
  const passwordHash = await app.get(PasswordService).hashNewPassword(TEST_PASSWORD);
  return app.get(PrismaService).user.create({
    data: {
      id: generateUuidV7(),
      fullName: 'Test User',
      phone: randomGhanaPhone(),
      passwordHash,
      role: overrides.role ?? 'staff',
      isActive: overrides.isActive ?? true,
      mustChangePassword: overrides.mustChangePassword ?? false,
    },
  });
}
