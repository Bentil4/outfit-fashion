import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AnnouncerService } from '../../../core/announcer.service';
import { Banner } from '../../../shared/components/banner/banner';
import { Button } from '../../../shared/components/button/button';
import { ErrorSummary } from '../../../shared/components/error-summary/error-summary';
import { TextInput } from '../../../shared/components/text-input/text-input';
import { RESET_PASSWORD_COPY, SIGN_IN_COPY } from '../../../shared/constants/microcopy';
import { FormError } from '../../../shared/models/form-error.model';
import { AuthService } from '../auth.service';
import { requiredText } from '../required-text.validator';

const IDENTIFIER_ID = 'forgot-identifier';

@Component({
  imports: [ReactiveFormsModule, RouterLink, Banner, Button, ErrorSummary, TextInput],
  selector: 'app-admin-forgot',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './forgot.html',
})
export class Forgot {
  private readonly auth = inject(AuthService);
  private readonly announcer = inject(AnnouncerService);

  protected readonly copy = RESET_PASSWORD_COPY;
  protected readonly signInCopy = SIGN_IN_COPY;
  protected readonly identifierId = IDENTIFIER_ID;
  protected readonly form = new FormGroup({
    identifier: new FormControl(this.auth.identifier(), {
      nonNullable: true,
      validators: [requiredText],
    }),
  });
  protected readonly submitting = signal(false);
  protected readonly confirmation = signal<string | null>(null);
  protected readonly failureMessage = signal<string | null>(null);
  protected readonly errors = signal<readonly FormError[]>([]);
  protected readonly focusRequest = signal(0);

  protected async submit(): Promise<void> {
    if (this.submitting()) {
      return;
    }
    this.failureMessage.set(null);
    if (this.form.invalid) {
      return this.showRequiredError();
    }
    this.errors.set([]);
    this.submitting.set(true);
    const result = await this.auth.requestPasswordReset(this.form.controls.identifier.value.trim());
    this.submitting.set(false);
    if (result.ok) {
      this.confirmation.set(result.value.message);
      return this.announcer.announcePolite(result.value.message);
    }
    this.confirmation.set(null);
    this.failureMessage.set(result.failure.message);
  }

  protected fieldError(): string | null {
    return this.errors().find((error) => error.fieldId === IDENTIFIER_ID)?.message ?? null;
  }

  private showRequiredError(): void {
    this.errors.set([{ fieldId: IDENTIFIER_ID, message: SIGN_IN_COPY.identifierRequired }]);
    this.focusRequest.update((request) => request + 1);
  }
}
