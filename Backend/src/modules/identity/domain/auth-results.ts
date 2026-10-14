import type { UserRole } from '../../../generated/prisma/client.js';
import type { CreatedSession } from '../session.service.js';

export interface PendingLogin {
  pendingToken: string;
  maskedPhone: string;
}

export interface SessionUser {
  id: string;
  name: string;
  role: UserRole;
}

export interface SignedIn {
  session: CreatedSession;
  user: SessionUser;
}
