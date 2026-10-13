import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { HlmButton } from '@spartan-ng/helm/button';
import { ButtonType, ButtonVariant } from '../../models/button.model';
import { uniqueId } from '../../utils/unique-id';
import { Icon } from '../icon/icon';

const BASE_CLASSES =
  'h-auto min-h-12 min-w-11 gap-2 rounded-[var(--radius-default)] px-6 text-sm font-semibold ' +
  'leading-5 tracking-[0.01em] whitespace-normal aria-disabled:cursor-not-allowed ' +
  'aria-disabled:opacity-60';

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: 'bg-primary text-on-primary hover:bg-primary-hover',
  secondary:
    'border-[1.5px] border-on-surface bg-transparent text-on-surface hover:bg-surface-container',
  whatsapp: 'bg-tertiary text-on-tertiary hover:bg-on-tertiary-fixed-variant',
  destructive: 'bg-error text-on-error hover:bg-on-error-container',
};

@Component({
  imports: [HlmButton, Icon],
  selector: 'app-button',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './button.html',
  host: { class: 'inline-flex flex-col items-start gap-2' },
})
export class Button {
  readonly variant = input<ButtonVariant>('primary');
  readonly type = input<ButtonType>('button');
  readonly disabledReason = input<string | null>(null);

  protected readonly reasonId = uniqueId('button-reason');
  protected readonly isBlocked = computed(() => !!this.disabledReason()?.trim());
  protected readonly classes = computed(() => `${BASE_CLASSES} ${VARIANT_CLASSES[this.variant()]}`);

  protected blockClickWhenDisabled(event: Event): void {
    if (this.isBlocked()) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  }
}
