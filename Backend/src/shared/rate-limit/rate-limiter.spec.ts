import { FixedWindowRateLimiter } from './index.js';

describe('FixedWindowRateLimiter', () => {
  const start = new Date('2026-10-13T10:00:00Z');
  const policy = { maxAttempts: 2, windowSeconds: 60 };

  it('allows attempts up to the limit and blocks the next one', () => {
    const limiter = new FixedWindowRateLimiter(policy);
    expect([1, 2, 3].map(() => limiter.isAllowed('a', start))).toEqual([true, true, false]);
  });

  it('counts each key separately', () => {
    const limiter = new FixedWindowRateLimiter(policy);
    [1, 2, 3].forEach(() => limiter.isAllowed('a', start));
    expect(limiter.isAllowed('b', start)).toBe(true);
  });

  it('starts a new window once the old one ends', () => {
    const limiter = new FixedWindowRateLimiter(policy);
    [1, 2, 3].forEach(() => limiter.isAllowed('a', start));
    const later = new Date(start.getTime() + 61_000);
    expect(limiter.isAllowed('a', later)).toBe(true);
  });

  it('drops expired windows once many keys have accumulated', () => {
    const limiter = new FixedWindowRateLimiter(policy);
    for (let index = 0; index < 1000; index += 1) {
      limiter.isAllowed(`key-${index}`, start);
    }
    const later = new Date(start.getTime() + 61_000);
    limiter.isAllowed('fresh', later);
    expect((limiter as unknown as { counters: Map<string, unknown> }).counters.size).toBe(1);
  });
});
