import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Banner } from '../../../shared/components/banner/banner';
import { Button } from '../../../shared/components/button/button';
import { ErrorSummary } from '../../../shared/components/error-summary/error-summary';
import { TextInput } from '../../../shared/components/text-input/text-input';
import { RESET_PASSWORD_COPY, SIGN_IN_COPY } from '../../../shared/constants/microcopy';
import { FormError } from '../../../shared/models/form-error.model';
import { AuthService } from '../auth.service';
import { requiredText } from '../required-text.validator';
import { PasswordField } from '../components/password-field/password-field';
import { AuthFailure } from '../models/auth.model';
import { ResendCooldown } from '../verify/resend-cooldown';

const CODE_ID = 'reset-code';
const NEW_PASSWORD_ID = 'reset-new-password';
const CONFIRM_ID = 'reset-confirm-password';
const requiredControl = (validator = Validators.required) =>
  new FormControl('', { nonNullable: true, validators: [validator] });

@Component({
  imports: [
    ReactiveFormsModule,
    RouterLink,
    Banner,
    Button,
    ErrorSummary,
    PasswordField,
    TextInput,
  ],
  selector: 'app-admin-reset',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './reset.html',
  providers: [ResendCooldown],
})
export class Reset {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly cooldown = inject(ResendCooldown);
  protected readonly copy = RESET_PASSWORD_COPY;
  protected readonly signInCopy = SIGN_IN_COPY;
  protected readonly ids = { code: CODE_ID, newPassword: NEW_PASSWORD_ID, confirm: CONFIRM_ID };
  protected readonly form = new FormGroup({
    code: requiredControl(requiredText),
    newPassword: requiredControl(),
    confirmPassword: requiredControl(),
  });
  protected readonly submitting = signal(false);
  protected readonly resending = signal(false);
  protected readonly failureMessage = signal<string | null>(null);
  protected readonly errors = signal<readonly FormError[]>([]);
  protected readonly focusRequest = signal(0);

  constructor() {
    if (this.auth.identifierForReset()) {
      this.cooldown.start();
    } else {
      void this.router.navigate(['/admin/login/forgot'], { replaceUrl: true });
    }
  }

  protected async submit(): Promise<void> {
    if (this.submitting()) {
      return;
    }
    this.failureMessage.set(null);
    const problems = this.findInputProblems();
    if (problems.length > 0) {
      return this.showErrors(problems);
    }
    this.errors.set([]);
    this.submitting.set(true);
    const { code, newPassword } = this.form.getRawValue();
    const result = await this.auth.resetPassword({ code: code.trim(), newPassword });
    this.submitting.set(false);
    if (result.ok) {
      return void this.router.navigate(['/admin/login']);
    }
    this.showFailure(result.failure);
  }

  protected async resend(): Promise<void> {
    if (this.resending() || this.cooldown.secondsLeft() > 0) {
      return;
    }
    this.failureMessage.set(null);
    this.resending.set(true);
    const result = await this.auth.requestPasswordReset(this.auth.identifierForReset());
    this.resending.set(false);
    if (result.ok) {
      return this.cooldown.restartAfterSending(SIGN_IN_COPY.resendSent);
    }
    this.failureMessage.set(result.failure.message);
  }

  protected fieldError(fieldId: string): string | null {
    return this.errors().find((error) => error.fieldId === fieldId)?.message ?? null;
  }

  private findInputProblems(): FormError[] {
    const { code, newPassword, confirmPassword } = this.form.controls;
    const problems: (FormError | null)[] = [
      code.invalid ? { fieldId: CODE_ID, message: SIGN_IN_COPY.codeRequired } : null,
      newPassword.invalid
        ? { fieldId: NEW_PASSWORD_ID, message: RESET_PASSWORD_COPY.newPasswordRequired }
        : null,
      confirmPassword.invalid
        ? { fieldId: CONFIRM_ID, message: RESET_PASSWORD_COPY.confirmRequired }
        : null,
      confirmPassword.valid && confirmPassword.value !== newPassword.value
        ? { fieldId: CONFIRM_ID, message: RESET_PASSWORD_COPY.mismatch }
        : null,
    ];
    return problems.filter((problem) => problem !== null);
  }

  private showFailure(failure: AuthFailure): void {
    if (failure.code === 'password_rule_violated') {
      return this.showErrors([{ fieldId: NEW_PASSWORD_ID, message: failure.message }]);
    }
    if (failure.code === 'invalid_code') {
      const message = failure.restartRequired
        ? `${failure.message} ${RESET_PASSWORD_COPY.codeExpired}`
        : failure.message;
      return this.showErrors([{ fieldId: CODE_ID, message }]);
    }
    this.failureMessage.set(failure.message);
  }

  private showErrors(errors: readonly FormError[]): void {
    this.errors.set(errors);
    this.focusRequest.update((request) => request + 1);
  }
}
