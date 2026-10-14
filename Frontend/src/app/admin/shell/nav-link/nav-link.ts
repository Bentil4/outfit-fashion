import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { Icon } from '../../../shared/components/icon/icon';
import { NavDestination } from '../models/nav-destination.model';

@Component({
  imports: [Icon, RouterLink, RouterLinkActive],
  selector: 'app-admin-nav-link',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './nav-link.html',
  host: { class: 'block' },
})
export class NavLink {
  readonly destination = input.required<NavDestination>();

  protected readonly link = computed(() => `/admin/${this.destination().path}`);
}
