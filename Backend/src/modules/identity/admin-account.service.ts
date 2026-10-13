import { Injectable } from '@nestjs/common';
import { writeAuditLog } from '../../shared/audit/index.js';
import { generateUuidV7 } from '../../shared/ids/index.js';
import { normaliseGhanaPhone } from '../../shared/phone/index.js';
import { SessionRepository } from './data/session.repository.js';
import { UserRepository } from './data/user.repository.js';
import { IdentityInputError } from './domain/identity-input-error.js';
import { parseIdentifier } from './domain/identifier.js';
import { PasswordService } from './password.service.js';

export interface NewAdminInput {
  fullName: string;
  email?: string;
  phone: string;
  password: string;
}

export interface ResetAdminInput {
  identifier: string;
  password: string;
}

@Injectable()
export class AdminAccountService {
  constructor(
    private readonly users: UserRepository,
    private readonly sessions: SessionRepository,
    private readonly passwords: PasswordService,
  ) {}

  async createAdmin(input: NewAdminInput, options: { force: boolean }): Promise<string> {
    const phone = normaliseGhanaPhone(input.phone);
    const email = input.email?.trim().toLowerCase() || null;
    if (!input.fullName.trim()) {
      throw new IdentityInputError('The full name is required.');
    }
    if (email && !email.includes('@')) {
      throw new IdentityInputError('The email address is not valid.');
    }
    if (!options.force && (await this.users.hasAnyAdmin())) {
      throw new IdentityInputError('An admin already exists. Pass --force to create another.');
    }
    await this.assertContactIsFree(phone, email);
    return this.insertAdmin({ fullName: input.fullName.trim(), email, phone }, input.password);
  }

  async resetAdminPassword({ identifier, password }: ResetAdminInput): Promise<string> {
    const parsed = parseIdentifier(identifier);
    const user = parsed ? await this.users.findByIdentifier(parsed) : null;
    if (!user || user.role !== 'admin') {
      throw new IdentityInputError('No admin account matches that email or phone number.');
    }
    if (!user.isActive) {
      throw new IdentityInputError('That admin account is deactivated.');
    }
    const passwordHash = await this.passwords.hashNewPassword(password);
    await this.users.runInTransaction(async (transaction) => {
      await this.users.replacePassword(user.id, passwordHash, transaction);
      const revoked = await this.sessions.revokeAllForUser(user.id, new Date(), transaction);
      await writeAuditLog(transaction, {
        actorUserId: null,
        action: 'user.admin_password_reset',
        entity: 'user',
        entityId: user.id,
        after: { sessionsRevoked: revoked },
        reason: 'reset-admin CLI',
      });
    });
    return user.id;
  }

  private async insertAdmin(
    contact: { fullName: string; email: string | null; phone: string },
    password: string,
  ): Promise<string> {
    const id = generateUuidV7();
    const passwordHash = await this.passwords.hashNewPassword(password);
    await this.users.runInTransaction(async (transaction) => {
      await this.users.create({ id, ...contact, passwordHash, role: 'admin' }, transaction);
      await writeAuditLog(transaction, {
        actorUserId: null,
        action: 'user.created',
        entity: 'user',
        entityId: id,
        after: { role: 'admin', isActive: true },
        reason: 'create-admin CLI',
      });
    });
    return id;
  }

  private async assertContactIsFree(phone: string, email: string | null): Promise<void> {
    const phoneTaken = await this.users.findByIdentifier({ phone });
    const emailTaken = email ? await this.users.findByIdentifier({ email }) : null;
    if (phoneTaken || emailTaken) {
      throw new IdentityInputError('A user with that phone number or email already exists.');
    }
  }
}
