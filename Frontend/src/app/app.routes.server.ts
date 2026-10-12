import { RenderMode, ServerRoute } from '@angular/ssr';
import { devServerRoutes } from './dev/dev-routes';

export const serverRoutes: ServerRoute[] = [
  ...devServerRoutes,
  { path: 'admin', renderMode: RenderMode.Client },
  { path: 'admin/**', renderMode: RenderMode.Client },
  { path: '**', renderMode: RenderMode.Server },
];
