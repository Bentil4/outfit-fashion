import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { BannerVariant } from '../../models/banner.model';
import { IconName } from '../../models/icon.model';
import { Icon } from '../icon/icon';

const VARIANT_CLASSES: Record<BannerVariant, string> = {
  alert: 'border-error bg-error-container text-on-error-container',
  notice: 'border-secondary bg-secondary-fixed text-on-secondary-fixed',
};

@Component({
  imports: [Icon],
  selector: 'app-banner',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './banner.html',
  host: { '[class]': 'hostClasses()' },
})
export class Banner {
  readonly variant = input<BannerVariant>('notice');

  protected readonly icon = computed<IconName>(() =>
    this.variant() === 'alert' ? 'error' : 'notice',
  );
  protected readonly hostClasses = computed(
    () =>
      `type-body-lg flex items-start gap-3 rounded-[var(--radius-default)] border-s-4 p-4 ${VARIANT_CLASSES[this.variant()]}`,
  );
}
