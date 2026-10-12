import { Routes } from '@angular/router';

export const adminRoutes: Routes = [
  {
    path: '',
    loadComponent: () => import('./overview/overview').then((m) => m.Overview),
    title: 'Admin | Outfit Fashion',
  },
];
