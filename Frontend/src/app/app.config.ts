import {
  ApplicationConfig,
  inject,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import { provideClientHydration } from '@angular/platform-browser';
import { provideSpartanHlm } from '@spartan-ng/helm/utils';
import { provideRouter, TitleStrategy } from '@angular/router';
import { routes } from './app.routes';
import { PageTitleStrategy } from './core/page-title.strategy';
import { provideApiHttp } from './core/http/provide-api-http';
import { RouteFocusService } from './core/route-focus.service';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideSpartanHlm(),
    provideRouter(routes),
    provideApiHttp(),
    provideClientHydration(),
    { provide: TitleStrategy, useExisting: PageTitleStrategy },
    provideAppInitializer(() => {
      inject(RouteFocusService);
    }),
  ],
};
