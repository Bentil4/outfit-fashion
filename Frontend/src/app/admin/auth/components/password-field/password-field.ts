import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import { FormControl } from '@angular/forms';
import { Button } from '../../../../shared/components/button/button';
import { TextInput } from '../../../../shared/components/text-input/text-input';

@Component({
  imports: [Button, TextInput],
  selector: 'app-password-field',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './password-field.html',
  host: { class: 'flex flex-col gap-2' },
})
export class PasswordField {
  readonly inputId = input.required<string>();
  readonly label = input.required<string>();
  readonly control = input.required<FormControl<string>>();
  readonly showLabel = input.required<string>();
  readonly hideLabel = input.required<string>();
  readonly hint = input<string | null>(null);
  readonly error = input<string | null>(null);

  protected readonly visible = signal(false);
  protected readonly type = computed(() => (this.visible() ? 'text' : 'password'));
  protected readonly toggleLabel = computed(() =>
    this.visible() ? this.hideLabel() : this.showLabel(),
  );

  protected toggle(): void {
    this.visible.update((visible) => !visible);
  }
}
