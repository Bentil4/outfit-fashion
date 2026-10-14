import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { Button } from '../../shared/components/button/button';
import { isRoleAllowed } from '../access/access-matrix';
import { AuthService } from '../auth/auth.service';
import { NAV_DESTINATIONS } from './nav-destinations';
import { MoreSheet } from './more-sheet/more-sheet';
import { NavLink } from './nav-link/nav-link';

@Component({
  imports: [Button, MoreSheet, NavLink, RouterOutlet],
  selector: 'app-admin-shell',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './admin-shell.html',
})
export class AdminShell {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  private readonly allowed = computed(() =>
    NAV_DESTINATIONS.filter((item) => isRoleAllowed(item.path, this.auth.user()?.role)),
  );

  protected readonly tabs = computed(() => this.allowed().filter((i) => i.placement === 'tab'));
  protected readonly more = computed(() => this.allowed().filter((i) => i.placement === 'more'));
  protected readonly userName = computed(() => this.auth.user()?.name ?? '');

  protected async signOut(): Promise<void> {
    await this.auth.signOut();
    await this.router.navigateByUrl('/admin/login');
  }
}
