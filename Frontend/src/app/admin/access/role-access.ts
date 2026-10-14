import { inject, Type } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { AuthService } from '../auth/auth.service';
import { isRoleAllowed } from './access-matrix';

const ACCESS_DENIED_TITLE = 'No access | Outfit Fashion';

// The route keeps its URL: a role that may not open the page gets the access-denied page in place
// of it, and the page's own chunk is never downloaded.
export function loadPageForRole(path: string, loadPage: () => Promise<Type<unknown>>) {
  const auth = inject(AuthService);
  return isRoleAllowed(path, auth.user()?.role)
    ? loadPage()
    : import('../access-denied/access-denied').then((m) => m.AccessDenied);
}

export function titleForRole(path: string, title: string): ResolveFn<string> {
  return () =>
    isRoleAllowed(path, inject(AuthService).user()?.role) ? title : ACCESS_DENIED_TITLE;
}
