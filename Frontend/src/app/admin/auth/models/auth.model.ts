export interface PendingLogin {
  readonly pendingToken: string;
  readonly maskedPhone: string;
}

export interface AuthFailure {
  readonly code: string;
  readonly message: string;
  readonly retryAfterSeconds?: number;
  readonly restartRequired?: boolean;
}

export type AuthResult<T> =
  { readonly ok: true; readonly value: T } | { readonly ok: false; readonly failure: AuthFailure };

export interface SdkOutcome<T> {
  readonly data?: T;
  readonly error?: unknown;
}

export interface PasswordResetEntry {
  readonly code: string;
  readonly newPassword: string;
}
