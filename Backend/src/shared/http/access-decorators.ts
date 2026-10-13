import { SetMetadata } from '@nestjs/common';
import type { CustomDecorator } from '@nestjs/common';

export const USER_ROLES = ['admin', 'staff'] as const;

export type AppRole = (typeof USER_ROLES)[number];

export const IS_PUBLIC_KEY = 'access:isPublic';
export const ALLOWED_ROLES_KEY = 'access:allowedRoles';

export function Public(): CustomDecorator<string> {
  return SetMetadata(IS_PUBLIC_KEY, true);
}

export function Roles(...roles: [AppRole, ...AppRole[]]): CustomDecorator<string> {
  return SetMetadata(ALLOWED_ROLES_KEY, roles);
}
