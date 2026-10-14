import type { Request } from 'express';
import type { AppRole } from './access-decorators.js';

export interface SessionPrincipal {
  sessionId: string;
  userId: string;
  role: AppRole;
  mustChangePassword: boolean;
}

export type AuthenticatedRequest = Request & { principal?: SessionPrincipal };
