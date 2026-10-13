import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { FormControl } from '@angular/forms';
import { uniqueId } from '../../utils/unique-id';
import { CURRENCY_PREFIX } from '../../utils/format-pesewas';
import { TextInput } from '../text-input/text-input';

// Display only: the visible prefix is not part of the value and nothing here parses money.
@Component({
  imports: [TextInput],
  selector: 'app-money-input',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './money-input.html',
})
export class MoneyInput {
  readonly label = input.required<string>();
  readonly control = input.required<FormControl<string>>();
  readonly inputId = input(uniqueId('money-input'));
  readonly required = input(false);
  readonly hint = input<string | null>(null);
  readonly error = input<string | null>(null);

  protected readonly currencyPrefix = CURRENCY_PREFIX;
}
