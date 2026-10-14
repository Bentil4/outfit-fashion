import { inject } from '@angular/core';
import { CanMatchFn } from '@angular/router';
import { AuthService } from '../auth/auth.service';
import { isRoleAllowed } from './access-matrix';

// Evaluated on every navigation, so a role change in the same tab is never served a stale page.
// The session is restored first because route matching runs before the parent auth guard.
export function roleCanOpen(path: string): CanMatchFn {
  return async () => {
    const auth = inject(AuthService);
    await auth.restoreSession();
    return isRoleAllowed(path, auth.user()?.role);
  };
}
