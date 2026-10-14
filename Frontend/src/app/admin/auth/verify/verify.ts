import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  Injector,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Banner } from '../../../shared/components/banner/banner';
import { Button } from '../../../shared/components/button/button';
import { Icon } from '../../../shared/components/icon/icon';
import { TextInput } from '../../../shared/components/text-input/text-input';
import { SIGN_IN_COPY } from '../../../shared/constants/microcopy';
import { AuthFailure } from '../models/auth.model';
import { AuthService } from '../auth.service';
import { safeRedirectTarget } from '../safe-redirect';
import { ResendCooldown } from './resend-cooldown';

const CODE_ID = 'login-code';

@Component({
  imports: [ReactiveFormsModule, RouterLink, Banner, Button, Icon, TextInput],
  selector: 'app-admin-verify',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './verify.html',
  providers: [ResendCooldown],
})
export class Verify {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly injector = inject(Injector);
  private readonly field = viewChild<ElementRef<HTMLElement>>('field');

  protected readonly cooldown = inject(ResendCooldown);
  protected readonly copy = SIGN_IN_COPY;
  protected readonly codeId = CODE_ID;
  protected readonly pending = this.auth.pending;
  protected readonly form = new FormGroup({
    code: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
  });
  protected readonly submitting = signal(false);
  protected readonly resending = signal(false);
  protected readonly codeAlertId = 'login-code-alert';
  protected readonly codeError = signal<string | null>(null);
  protected readonly resendError = signal<string | null>(null);

  constructor() {
    this.form.controls.code.valueChanges
      .pipe(takeUntilDestroyed())
      .subscribe(() => this.codeError.set(null));
    if (this.pending()) {
      this.cooldown.start();
    } else {
      void this.router.navigate(['/admin/login'], { replaceUrl: true });
    }
  }

  protected async submit(): Promise<void> {
    if (this.submitting()) {
      return;
    }
    this.codeError.set(null);
    if (this.form.controls.code.invalid) {
      return this.showCodeError(SIGN_IN_COPY.codeRequired);
    }
    this.submitting.set(true);
    const result = await this.auth.verifyCode(this.form.controls.code.value.trim());
    this.submitting.set(false);
    if (result.ok) {
      const target = safeRedirectTarget(this.route.snapshot.queryParamMap.get('redirect'));
      return void this.router.navigateByUrl(target);
    }
    this.handleVerifyFailure(result.failure);
  }

  protected async resend(): Promise<void> {
    if (this.resending()) {
      return;
    }
    this.resendError.set(null);
    this.resending.set(true);
    const result = await this.auth.resendCode();
    this.resending.set(false);
    if (result.ok) {
      return this.cooldown.restartAfterSending(SIGN_IN_COPY.resendSent);
    }
    if (this.restartSignIn(result.failure)) {
      return;
    }
    if (result.failure.retryAfterSeconds) {
      return this.cooldown.start(result.failure.retryAfterSeconds);
    }
    this.resendError.set(result.failure.message);
  }

  private handleVerifyFailure(failure: AuthFailure): void {
    if (!this.restartSignIn(failure)) {
      this.showCodeError(failure.message);
    }
  }

  private restartSignIn(failure: AuthFailure): boolean {
    const needsFreshLogin = failure.restartRequired || failure.code === 'login_expired';
    if (needsFreshLogin) {
      this.auth.abandonPendingLogin(failure.message);
      void this.router.navigate(['/admin/login'], { queryParamsHandling: 'preserve' });
    }
    return !!needsFreshLogin;
  }

  private showCodeError(message: string): void {
    this.codeError.set(message);
    afterNextRender(() => this.field()?.nativeElement.querySelector('input')?.focus(), {
      injector: this.injector,
    });
  }
}
