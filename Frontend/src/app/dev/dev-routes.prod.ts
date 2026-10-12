import { Routes } from '@angular/router';
import { ServerRoute } from '@angular/ssr';

// Swapped in by the production fileReplacement so no dev-only chunk can ship.
export const devRoutes: Routes = [];

export const devServerRoutes: ServerRoute[] = [];
