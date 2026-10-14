import { Route, Routes } from '@angular/router';
import { ADMIN_ACCESS_MATRIX } from './access/access-matrix';
import { roleCanOpen } from './access/role-access';

const accessDeniedRoute = (path: string): Route => ({
  path,
  title: 'No access | Outfit Fashion',
  loadComponent: () => import('./access-denied/access-denied').then((m) => m.AccessDenied),
});

// Each path has an allowed route and, right after it, an access-denied route on the same path:
// the URL stays in place and only the matching role loads the page's chunk.
export const adminPageRoutes: Routes = ADMIN_ACCESS_MATRIX.flatMap(({ path, heading }) => [
  {
    path,
    canMatch: [roleCanOpen(path)],
    title: `${heading} | Outfit Fashion`,
    data: { heading },
    loadComponent: () => import('./placeholder/admin-placeholder').then((m) => m.AdminPlaceholder),
  },
  accessDeniedRoute(path),
]);
