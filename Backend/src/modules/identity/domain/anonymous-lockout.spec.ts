import { AnonymousLockout } from './anonymous-lockout.js';

describe('AnonymousLockout', () => {
  const start = new Date('2026-10-14T10:00:00Z');
  const policy = { threshold: 3, durationMinutes: 15 };

  function failTimes(lockout: AnonymousLockout, key: string, times: number): void {
    for (let count = 0; count < times; count += 1) {
      lockout.recordFailure(key, start);
    }
  }

  it('locks an identifier once it reaches the threshold, and not before', () => {
    const lockout = new AnonymousLockout(policy);
    failTimes(lockout, 'a', 2);
    expect(lockout.isLocked('a', start)).toBe(false);
    failTimes(lockout, 'a', 1);
    expect(lockout.isLocked('a', start)).toBe(true);
    expect(lockout.isLocked('b', start)).toBe(false);
  });

  it('unlocks and restarts the count after the window', () => {
    const lockout = new AnonymousLockout(policy);
    failTimes(lockout, 'a', 3);
    const later = new Date(start.getTime() + 16 * 60_000);
    expect(lockout.isLocked('a', later)).toBe(false);
    lockout.recordFailure('a', later);
    expect(lockout.isLocked('a', later)).toBe(false);
  });

  it('drops expired windows once many identifiers have accumulated', () => {
    const lockout = new AnonymousLockout(policy);
    for (let index = 0; index < 1000; index += 1) {
      lockout.recordFailure(`key-${index}`, start);
    }
    lockout.recordFailure('fresh', new Date(start.getTime() + 16 * 60_000));
    expect((lockout as unknown as { windows: Map<string, unknown> }).windows.size).toBe(1);
  });

  it('forgets an identifier when cleared', () => {
    const lockout = new AnonymousLockout(policy);
    failTimes(lockout, 'a', 3);
    lockout.clear('a');
    expect(lockout.isLocked('a', start)).toBe(false);
  });
});
