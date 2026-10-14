import { Routes } from '@angular/router';
import { ADMIN_ACCESS_MATRIX } from './access/access-matrix';
import { loadPageForRole, titleForRole } from './access/role-access';

export const adminPageRoutes: Routes = ADMIN_ACCESS_MATRIX.map(({ path, heading }) => ({
  path,
  title: titleForRole(path, `${heading} | Outfit Fashion`),
  data: { heading },
  loadComponent: () =>
    loadPageForRole(path, () =>
      import('./placeholder/admin-placeholder').then((m) => m.AdminPlaceholder),
    ),
}));
