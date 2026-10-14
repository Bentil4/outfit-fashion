import { Routes } from '@angular/router';

export const adminRoutes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./auth/login/login').then((m) => m.Login),
    title: 'Sign in | Outfit Fashion',
  },
  {
    path: 'login/verify',
    loadComponent: () => import('./auth/verify/verify').then((m) => m.Verify),
    title: 'Enter your code | Outfit Fashion',
  },
  {
    path: '',
    loadComponent: () => import('./overview/overview').then((m) => m.Overview),
    title: 'Admin | Outfit Fashion',
  },
];
