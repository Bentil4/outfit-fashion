import { isDevMode } from '@angular/core';
import { Routes } from '@angular/router';
import { RenderMode, ServerRoute } from '@angular/ssr';

export const devRoutes: Routes = isDevMode()
  ? [
      {
        path: '__components',
        loadComponent: () =>
          import('./components-page/components-page').then((m) => m.ComponentsPage),
        title: 'Base components | Outfit Fashion',
      },
    ]
  : [];

export const devServerRoutes: ServerRoute[] = isDevMode()
  ? [{ path: '__components', renderMode: RenderMode.Client }]
  : [];
