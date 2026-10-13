import { hasExpiredLock, isLocked, lockedUntilAfterFailure } from './lockout-policy.js';

const now = new Date('2026-10-13T10:00:00Z');
const policy = { threshold: 5, durationMinutes: 15 };

describe('lockout policy', () => {
  it('does not lock below the threshold', () => {
    expect(lockedUntilAfterFailure(4, now, policy)).toBeNull();
  });

  it('locks for the configured minutes once the threshold is reached', () => {
    expect(lockedUntilAfterFailure(5, now, policy)).toEqual(new Date('2026-10-13T10:15:00Z'));
  });

  it('treats a future lockedUntil as locked and a past one as expired', () => {
    const future = { failedLoginCount: 5, lockedUntil: new Date('2026-10-13T10:15:00Z') };
    const past = { failedLoginCount: 5, lockedUntil: new Date('2026-10-13T09:59:00Z') };
    expect([isLocked(future, now), hasExpiredLock(future, now)]).toEqual([true, false]);
    expect([isLocked(past, now), hasExpiredLock(past, now)]).toEqual([false, true]);
  });

  it('is neither locked nor expired when never locked', () => {
    const open = { failedLoginCount: 2, lockedUntil: null };
    expect([isLocked(open, now), hasExpiredLock(open, now)]).toEqual([false, false]);
  });
});
