import { Location } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  viewChild,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter, map } from 'rxjs';
import { LiveRegions } from './core/live-regions/live-regions';
import { SKIP_LINK_LABEL } from './shared/constants/microcopy';

const MAIN_FRAGMENT = '#main-content';

@Component({
  imports: [RouterOutlet, LiveRegions],
  selector: 'app-root',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './app.html',
})
export class App {
  protected readonly skipLinkLabel = SKIP_LINK_LABEL;
  private readonly main = viewChild.required<ElementRef<HTMLElement>>('main');
  private readonly location = inject(Location);
  private readonly currentPath = toSignal(
    inject(Router).events.pipe(
      filter((event) => event instanceof NavigationEnd),
      map(() => this.location.path()),
    ),
    { initialValue: this.location.path() },
  );

  // Resolves against the current page so new-tab or pre-hydration use never navigates home.
  protected readonly skipLinkHref = computed(
    () => `${this.currentPath().split('#')[0]}${MAIN_FRAGMENT}`,
  );

  protected focusMain(event: Event): void {
    event.preventDefault();
    this.main().nativeElement.focus();
  }
}
