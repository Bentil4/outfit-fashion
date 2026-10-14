import { computed, inject, Injectable, signal } from '@angular/core';
import {
  getCurrentUser,
  login,
  logout,
  resendLoginCode,
  SessionUserDto,
  verifyLoginCode,
} from '../../api-client';
import { asUserActivity } from '../../core/http/user-activity';
import { toAuthResult } from './auth-result';
import { AuthResult, PendingLogin } from './models/auth.model';
import { PendingLoginStorage } from './pending-login-storage';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly storage = inject(PendingLoginStorage);
  private readonly currentUser = signal<SessionUserDto | null | undefined>(undefined);
  private readonly pendingLogin = signal<PendingLogin | null>(this.storage.read());
  private readonly rememberedIdentifier = signal('');
  private readonly pendingNotice = signal<string | null>(null);

  readonly user = this.currentUser.asReadonly();
  readonly isSignedIn = computed(() => !!this.currentUser());
  readonly pending = this.pendingLogin.asReadonly();
  readonly identifier = this.rememberedIdentifier.asReadonly();
  readonly notice = this.pendingNotice.asReadonly();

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

  async signOut(): Promise<void> {
    await logout(asUserActivity({ body: undefined }));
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
}
