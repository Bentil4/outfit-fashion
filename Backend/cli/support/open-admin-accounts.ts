import { AdminAccountService } from '../../src/modules/identity/admin-account.service.js';
import { SessionRepository } from '../../src/modules/identity/data/session.repository.js';
import { UserRepository } from '../../src/modules/identity/data/user.repository.js';
import { PasswordService } from '../../src/modules/identity/password.service.js';
import { AppConfigService, readProcessEnvironment } from '../../src/shared/config/index.js';
import { PrismaService } from '../../src/shared/database/index.js';

export interface OpenedAdminAccounts {
  accounts: AdminAccountService;
  close: () => Promise<void>;
}

// tsx does not emit decorator metadata, so Nest dependency injection is not available here.
export function openAdminAccounts(): OpenedAdminAccounts {
  const config = new AppConfigService(readProcessEnvironment());
  const prisma = new PrismaService(config);
  const accounts = new AdminAccountService(
    new UserRepository(prisma),
    new SessionRepository(prisma),
    new PasswordService(config),
  );
  return { accounts, close: () => prisma.$disconnect() };
}
