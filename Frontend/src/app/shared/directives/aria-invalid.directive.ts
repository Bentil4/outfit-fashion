import { Directive, input } from '@angular/core';

// Spartan's input binds aria-invalid itself from form-control state and wins on first render over a
// plain attribute binding. Declared after HlmInput so this binding runs last and reflects the
// error message the component is actually showing.
@Directive({
  selector: '[appAriaInvalid]',
  host: { '[attr.aria-invalid]': 'appAriaInvalid() ? "true" : null' },
})
export class AriaInvalid {
  readonly appAriaInvalid = input(false);
}
