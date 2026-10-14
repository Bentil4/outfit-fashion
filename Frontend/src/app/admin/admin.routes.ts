import { Routes } from '@angular/router';
import { adminPageRoutes } from './admin-page.routes';
import { authGuard } from './auth/auth.guard';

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
    path: 'login/forgot',
    loadComponent: () => import('./auth/forgot/forgot').then((m) => m.Forgot),
    title: 'Forgot password | Outfit Fashion',
  },
  {
    path: 'login/reset',
    loadComponent: () => import('./auth/reset/reset').then((m) => m.Reset),
    title: 'Reset password | Outfit Fashion',
  },
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () => import('./shell/admin-shell').then((m) => m.AdminShell),
    children: [
      {
        path: '',
        loadComponent: () => import('./overview/overview').then((m) => m.Overview),
        title: 'Admin | Outfit Fashion',
      },
      ...adminPageRoutes,
      {
        path: '**',
        loadComponent: () => import('./not-found/not-found').then((m) => m.NotFound),
        title: 'Page not found | Outfit Fashion',
      },
    ],
  },
];
