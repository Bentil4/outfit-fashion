import {
  addMinutes,
  codeMatchesHash,
  generateCode,
  hashCode,
  secondsUntilResendAllowed,
} from './auth-code.js';

describe('auth code helpers', () => {
  it('generates six digits, keeping leading zeros', () => {
    for (let run = 0; run < 200; run += 1) {
      expect(generateCode()).toMatch(/^\d{6}$/);
    }
  });

  it('matches only the right code for the right pending token', () => {
    const hash = hashCode('012345', 'token-a');
    expect(codeMatchesHash({ code: '012345', pendingToken: 'token-a', hash })).toBe(true);
    expect(codeMatchesHash({ code: '012346', pendingToken: 'token-a', hash })).toBe(false);
    expect(codeMatchesHash({ code: '012345', pendingToken: 'token-b', hash })).toBe(false);
    expect(codeMatchesHash({ code: '012345', pendingToken: 'token-a', hash: 'short' })).toBe(false);
  });

  it('never stores the code in its hash', () => {
    expect(hashCode('482913', 'token')).not.toContain('482913');
  });

  it('adds minutes without changing the original date', () => {
    const start = new Date('2026-10-13T10:00:00Z');
    expect(addMinutes(start, 10).toISOString()).toBe('2026-10-13T10:10:00.000Z');
    expect(start.toISOString()).toBe('2026-10-13T10:00:00.000Z');
  });

  it('counts down the resend cooldown and stops at zero', () => {
    const codeCreatedAt = new Date('2026-10-13T10:00:00Z');
    const at = (seconds: number) => new Date(codeCreatedAt.getTime() + seconds * 1000);
    const wait = (seconds: number) =>
      secondsUntilResendAllowed({ codeCreatedAt, now: at(seconds), cooldownSeconds: 30 });
    expect(wait(0)).toBe(30);
    expect(wait(12.4)).toBe(18);
    expect(wait(30)).toBe(0);
    expect(wait(90)).toBe(0);
  });
});
