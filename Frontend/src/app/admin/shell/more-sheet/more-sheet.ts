import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { HlmSheetImports } from '@spartan-ng/helm/sheet';
import { Button } from '../../../shared/components/button/button';
import { Icon } from '../../../shared/components/icon/icon';
import { NavDestination } from '../models/nav-destination.model';

@Component({
  imports: [Button, HlmSheetImports, Icon, RouterLink, RouterLinkActive],
  selector: 'app-admin-more-sheet',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './more-sheet.html',
  host: { class: 'block' },
})
export class MoreSheet {
  readonly destinations = input.required<readonly NavDestination[]>();
  readonly userName = input.required<string>();
  readonly signOutRequested = output<void>();
}
