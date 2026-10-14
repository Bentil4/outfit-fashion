import { computed, inject, Injectable, signal } from '@angular/core';
import {
  forgotPassword,
  ForgotPasswordResultDto,
  getCurrentUser,
  login,
  logout,
  resendLoginCode,
  resetPassword,
  SessionUserDto,
  verifyLoginCode,
} from '../../api-client';
import { AnnouncerService } from '../../core/announcer.service';
import { asUserActivity } from '../../core/http/user-activity';
import { RESET_PASSWORD_COPY } from '../../shared/constants/microcopy';
import { toAuthFailure, toAuthResult } from './auth-result';
import { AuthResult, PasswordResetEntry, PendingLogin } from './models/auth.model';
import { PendingLoginStorage } from './pending-login-storage';
import { ResetIdentifierStorage } from './reset-identifier-storage';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly storage = inject(PendingLoginStorage);
  private readonly resetStorage = inject(ResetIdentifierStorage);
  private readonly announcer = inject(AnnouncerService);
  private readonly currentUser = signal<SessionUserDto | null | undefined>(undefined);
  private readonly pendingLogin = signal<PendingLogin | null>(this.storage.read());
  private readonly rememberedIdentifier = signal('');
  private readonly pendingNotice = signal<string | null>(null);
  private readonly resetIdentifier = signal(this.resetStorage.read());

  readonly user = this.currentUser.asReadonly();
  readonly isSignedIn = computed(() => !!this.currentUser());
  readonly pending = this.pendingLogin.asReadonly();
  readonly identifier = this.rememberedIdentifier.asReadonly();
  readonly notice = this.pendingNotice.asReadonly();
  readonly identifierForReset = this.resetIdentifier.asReadonly();

  async restoreSession(): Promise<boolean> {
    if (this.currentUser() === undefined) {
      const outcome = await getCurrentUser();
      this.currentUser.set(outcome.data ?? null);
    }
    return this.isSignedIn();
  }

  async signIn(identifier: string, password: string): Promise<AuthResult<PendingLogin>> {
    this.rememberedIdentifier.set(identifier);
    const result = toAuthResult(await login(asUserActivity({ body: { identifier, password } })));
    if (result.ok) {
      this.startPendingLogin(result.value);
      this.pendingNotice.set(null);
    }
    return result;
  }

  async verifyCode(code: string): Promise<AuthResult<SessionUserDto>> {
    const pendingToken = this.pendingLogin()?.pendingToken ?? '';
    const result = toAuthResult(
      await verifyLoginCode(asUserActivity({ body: { pendingToken, code } })),
    );
    if (result.ok) {
      this.currentUser.set(result.value);
      this.abandonPendingLogin();
    }
    return result;
  }

  async resendCode(): Promise<AuthResult<PendingLogin>> {
    const pendingToken = this.pendingLogin()?.pendingToken ?? '';
    const outcome = await resendLoginCode(asUserActivity({ body: { pendingToken } }));
    const result = toAuthResult(outcome);
    if (!result.ok) {
      return result;
    }
    const renewed = { pendingToken, maskedPhone: result.value.maskedPhone };
    this.startPendingLogin(renewed);
    return { ok: true, value: renewed };
  }

  async requestPasswordReset(identifier: string): Promise<AuthResult<ForgotPasswordResultDto>> {
    if (identifier.trim() === '') {
      return { ok: false, failure: toAuthFailure(undefined) };
    }
    this.resetStorage.save(identifier);
    this.resetIdentifier.set(identifier);
    return toAuthResult(await forgotPassword(asUserActivity({ body: { identifier } })));
  }

  async resetPassword(entry: PasswordResetEntry): Promise<AuthResult<void>> {
    const identifier = this.resetIdentifier();
    const outcome = await resetPassword(asUserActivity({ body: { identifier, ...entry } }));
    if (outcome.error !== undefined) {
      return toAuthResult(outcome);
    }
    this.finishPasswordReset();
    return { ok: true, value: undefined };
  }

  async signOut(): Promise<void> {
    try {
      await logout(asUserActivity({ body: undefined }));
    } catch {
      // The client is signed out locally even when the server could not be reached.
    }
    this.currentUser.set(null);
    this.rememberedIdentifier.set('');
    this.abandonPendingLogin();
  }

  abandonPendingLogin(notice: string | null = null): void {
    this.storage.clear();
    this.pendingLogin.set(null);
    this.pendingNotice.set(notice);
  }

  private startPendingLogin(pending: PendingLogin): void {
    this.storage.save(pending);
    this.pendingLogin.set(pending);
  }

  private finishPasswordReset(): void {
    this.resetStorage.clear();
    this.resetIdentifier.set('');
    this.pendingNotice.set(RESET_PASSWORD_COPY.success);
    this.announcer.announcePolite(RESET_PASSWORD_COPY.success);
  }
}
