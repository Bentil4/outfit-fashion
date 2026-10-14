import { AbstractControl, ValidationErrors } from '@angular/forms';

export function requiredText(control: AbstractControl<string>): ValidationErrors | null {
  return control.value.trim() === '' ? { required: true } : null;
}
