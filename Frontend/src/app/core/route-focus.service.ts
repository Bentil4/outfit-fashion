import { DOCUMENT } from '@angular/common';
import { afterNextRender, inject, Injectable, Injector, isDevMode } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { filter, map } from 'rxjs';

const MAIN_SELECTOR = 'main';
const HEADING_SELECTOR = 'main h1';

const pathOf = (url: string) => url.split(/[?#]/)[0];

@Injectable({ providedIn: 'root' })
export class RouteFocusService {
  private readonly document = inject(DOCUMENT);
  private readonly injector = inject(Injector);
  private currentPath: string | undefined;

  constructor() {
    inject(Router)
      .events.pipe(
        filter((event): event is NavigationEnd => event instanceof NavigationEnd),
        map((event) => pathOf(event.urlAfterRedirects)),
        takeUntilDestroyed(),
      )
      .subscribe((path) => this.handleNavigatedPath(path));
  }

  private handleNavigatedPath(path: string): void {
    const previousPath = this.currentPath;
    this.currentPath = path;
    if (previousPath !== undefined && previousPath !== path) {
      afterNextRender(() => this.focusHeadingOrMain(), { injector: this.injector });
    }
  }

  private focusHeadingOrMain(): void {
    const heading = this.document.querySelector<HTMLElement>(HEADING_SELECTOR);
    if (heading) {
      heading.setAttribute('tabindex', '-1');
      heading.focus();
      return;
    }
    this.document.querySelector<HTMLElement>(MAIN_SELECTOR)?.focus();
    if (isDevMode()) {
      throw new Error('Route rendered no <h1> inside <main>; focus fell back to <main>.');
    }
  }
}
