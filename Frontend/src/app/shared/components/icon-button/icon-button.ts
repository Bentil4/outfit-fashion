import { ChangeDetectionStrategy, Component, computed, input, isDevMode } from '@angular/core';
import { HlmButton } from '@spartan-ng/helm/button';
import { HlmTooltip } from '@spartan-ng/helm/tooltip';
import { IconName } from '../../models/icon.model';
import { Icon } from '../icon/icon';

@Component({
  imports: [HlmButton, HlmTooltip, Icon],
  selector: 'app-icon-button',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './icon-button.html',
  host: { class: 'inline-flex' },
})
export class IconButton {
  readonly label = input.required<string>();
  readonly icon = input.required<IconName>();

  protected readonly accessibleName = computed(() => {
    const name = this.label().trim();
    if (name === '' && isDevMode()) {
      throw new Error('app-icon-button requires a non-empty accessible name (label).');
    }
    return name;
  });
}
