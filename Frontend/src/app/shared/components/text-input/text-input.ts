import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { HlmInput } from '@spartan-ng/helm/input';
import { HlmLabel } from '@spartan-ng/helm/label';
import { REQUIRED_LABEL } from '../../constants/microcopy';
import { AriaInvalid } from '../../directives/aria-invalid.directive';
import { uniqueId } from '../../utils/unique-id';
import { Icon } from '../icon/icon';

@Component({
  imports: [ReactiveFormsModule, HlmLabel, Icon, HlmInput, AriaInvalid],
  selector: 'app-text-input',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './text-input.html',
  host: { class: 'flex flex-col gap-1' },
})
export class TextInput {
  readonly label = input.required<string>();
  readonly control = input.required<FormControl<string>>();
  readonly inputId = input(uniqueId('text-input'));
  readonly type = input('text');
  readonly required = input(false);
  readonly hint = input<string | null>(null);
  readonly error = input<string | null>(null);
  readonly prefix = input<string | null>(null);
  readonly placeholder = input('');
  readonly inputmode = input<string | null>(null);
  readonly autocomplete = input<string | null>(null);
  readonly pattern = input<string | null>(null);
  readonly alertId = input<string | null>(null);

  protected readonly requiredLabel = REQUIRED_LABEL;
  protected readonly hintId = computed(() => `${this.inputId()}-hint`);
  protected readonly errorId = computed(() => `${this.inputId()}-error`);
  protected readonly prefixId = computed(() => `${this.inputId()}-prefix`);
  protected readonly hasError = computed(() => !!this.error() || !!this.alertId());
  protected readonly describedBy = computed(() => this.joinDescribedByIds());

  private joinDescribedByIds(): string | null {
    const ids = [
      this.prefix() ? this.prefixId() : null,
      this.hint() ? this.hintId() : null,
      this.error() ? this.errorId() : null,
      this.alertId(),
    ].filter((id): id is string => id !== null);
    return ids.length > 0 ? ids.join(' ') : null;
  }
}
