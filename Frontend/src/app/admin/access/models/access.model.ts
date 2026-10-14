import { SessionUserDto } from '../../../api-client';

export type AdminRole = SessionUserDto['role'];

export interface AdminRouteAccess {
  readonly path: string;
  readonly heading: string;
  readonly roles: readonly AdminRole[];
}
