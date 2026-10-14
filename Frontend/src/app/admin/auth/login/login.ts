import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Banner } from '../../../shared/components/banner/banner';
import { Button } from '../../../shared/components/button/button';
import { ErrorSummary } from '../../../shared/components/error-summary/error-summary';
import { TextInput } from '../../../shared/components/text-input/text-input';
import { SIGN_IN_COPY } from '../../../shared/constants/microcopy';
import { FormError } from '../../../shared/models/form-error.model';
import { AuthService } from '../auth.service';

const IDENTIFIER_ID = 'login-identifier';
const PASSWORD_ID = 'login-password';

@Component({
  imports: [ReactiveFormsModule, RouterLink, Banner, Button, ErrorSummary, TextInput],
  selector: 'app-admin-login',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './login.html',
})
export class Login {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  protected readonly copy = SIGN_IN_COPY;
  protected readonly identifierId = IDENTIFIER_ID;
  protected readonly passwordId = PASSWORD_ID;
  protected readonly notice = this.auth.notice;
  protected readonly form = new FormGroup({
    identifier: new FormControl(this.auth.identifier(), {
      nonNullable: true,
      validators: [Validators.required],
    }),
    password: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
  });
  protected readonly submitting = signal(false);
  protected readonly showPassword = signal(false);
  protected readonly errors = signal<readonly FormError[]>([]);
  protected readonly focusRequest = signal(0);
  protected readonly failureMessage = signal<string | null>(null);
  protected readonly passwordType = computed(() => (this.showPassword() ? 'text' : 'password'));
  protected readonly passwordToggleLabel = computed(() =>
    this.showPassword() ? SIGN_IN_COPY.hidePassword : SIGN_IN_COPY.showPassword,
  );

  protected togglePasswordVisibility(): void {
    this.showPassword.update((visible) => !visible);
  }

  protected async submit(): Promise<void> {
    if (this.submitting()) {
      return;
    }
    this.failureMessage.set(null);
    if (this.form.invalid) {
      return this.showErrors(this.requiredFieldErrors());
    }
    this.submitting.set(true);
    const { identifier, password } = this.form.getRawValue();
    const result = await this.auth.signIn(identifier.trim(), password);
    this.submitting.set(false);
    if (result.ok) {
      return void this.router.navigate(['verify'], {
        relativeTo: this.route,
        queryParamsHandling: 'preserve',
      });
    }
    this.failureMessage.set(result.failure.message);
    this.showErrors([{ fieldId: IDENTIFIER_ID, message: result.failure.message }]);
  }

  protected fieldError(fieldId: string): string | null {
    if (this.failureMessage()) {
      return null;
    }
    return this.errors().find((error) => error.fieldId === fieldId)?.message ?? null;
  }

  private requiredFieldErrors(): FormError[] {
    const { identifier, password } = this.form.controls;
    const candidates: (FormError | null)[] = [
      identifier.invalid
        ? { fieldId: IDENTIFIER_ID, message: SIGN_IN_COPY.identifierRequired }
        : null,
      password.invalid ? { fieldId: PASSWORD_ID, message: SIGN_IN_COPY.passwordRequired } : null,
    ];
    return candidates.filter((error) => error !== null);
  }

  private showErrors(errors: readonly FormError[]): void {
    this.errors.set(errors);
    this.focusRequest.update((request) => request + 1);
  }
}
