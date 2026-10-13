import { Routes } from '@angular/router';
import { devRoutes } from './dev/dev-routes';

export const routes: Routes = [
  ...devRoutes,
  {
    path: 'admin',
    loadChildren: () => import('./admin/admin.routes').then((m) => m.adminRoutes),
  },
  {
    path: '',
    loadChildren: () => import('./storefront/storefront.routes').then((m) => m.storefrontRoutes),
  },
];
