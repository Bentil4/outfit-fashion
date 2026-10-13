export interface LockoutPolicy {
  threshold: number;
  durationMinutes: number;
}

export interface LockoutState {
  failedLoginCount: number;
  lockedUntil: Date | null;
}

const MILLISECONDS_PER_MINUTE = 60_000;

export function isLocked(state: LockoutState, now: Date): boolean {
  return state.lockedUntil !== null && state.lockedUntil > now;
}

export function hasExpiredLock(state: LockoutState, now: Date): boolean {
  return state.lockedUntil !== null && state.lockedUntil <= now;
}

export function lockedUntilAfterFailure(
  failedLoginCount: number,
  now: Date,
  policy: LockoutPolicy,
): Date | null {
  if (failedLoginCount < policy.threshold) {
    return null;
  }
  return new Date(now.getTime() + policy.durationMinutes * MILLISECONDS_PER_MINUTE);
}
