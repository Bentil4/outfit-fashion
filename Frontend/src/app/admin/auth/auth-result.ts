import { SIGN_IN_COPY } from '../../shared/constants/microcopy';
import { AuthFailure, AuthResult } from './models/auth.model';

interface SdkOutcome<T> {
  readonly data?: T;
  readonly error?: unknown;
}

export function toAuthResult<T>(outcome: SdkOutcome<T>): AuthResult<T> {
  return outcome.data !== undefined
    ? { ok: true, value: outcome.data }
    : { ok: false, failure: toAuthFailure(outcome.error) };
}

export function toAuthFailure(error: unknown): AuthFailure {
  const envelope = error as
    { code?: unknown; message?: unknown; details?: Record<string, unknown> } | undefined;
  if (typeof envelope?.code !== 'string' || typeof envelope.message !== 'string') {
    return { code: 'unknown', message: SIGN_IN_COPY.fallbackError };
  }
  const retryAfterSeconds = envelope.details?.['retryAfterSeconds'];
  return {
    code: envelope.code,
    message: envelope.message,
    retryAfterSeconds: typeof retryAfterSeconds === 'number' ? retryAfterSeconds : undefined,
    restartRequired: envelope.details?.['restartRequired'] === true,
  };
}
