import { Module } from '@nestjs/common';
import { NotificationsModule } from '../notifications/index.js';
import { APP_GUARD } from '@nestjs/core';
import { AuthController } from './api/auth.controller.js';
import { AccessGuard } from './api/access.guard.js';
import { AccountService } from './account.service.js';
import { AdminAccountService } from './admin-account.service.js';
import { AuthCodeService } from './auth-code.service.js';
import { CredentialsService } from './credentials.service.js';
import { AuthCodeRepository } from './data/auth-code.repository.js';
import { SessionRepository } from './data/session.repository.js';
import { UserRepository } from './data/user.repository.js';
import { IdentityService } from './identity.service.js';
import { SessionStarterService } from './session-starter.service.js';
import { LoginService } from './login.service.js';
import { PasswordService } from './password.service.js';
import { SessionService } from './session.service.js';

@Module({
  imports: [NotificationsModule],
  controllers: [AuthController],
  providers: [
    { provide: APP_GUARD, useClass: AccessGuard },
    IdentityService,
    CredentialsService,
    SessionService,
    AdminAccountService,
    UserRepository,
    SessionRepository,
    AuthCodeRepository,
    AuthCodeService,
    LoginService,
    SessionStarterService,
    AccountService,
    PasswordService,
  ],
  exports: [IdentityService],
})
export class IdentityModule {}
