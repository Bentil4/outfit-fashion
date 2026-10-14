import { createHash } from 'node:crypto';
import type { LockoutPolicy } from './lockout-policy.js';

const SWEEP_THRESHOLD = 1000;
const MILLISECONDS_PER_MINUTE = 60_000;

interface FailureWindow {
  failures: number;
  windowEndsAt: number;
}

// Counts failures for identifiers with no usable account so a lockout reply never reveals
// whether an account exists. Held in memory, keyed by a hash of the normalised identifier.
export class AnonymousLockout {
  private readonly windows = new Map<string, FailureWindow>();

  constructor(private readonly policy: LockoutPolicy) {}

  isLocked(identifierKey: string, now: Date): boolean {
    const window = this.windows.get(hashKey(identifierKey));
    return (
      window !== undefined &&
      window.windowEndsAt > now.getTime() &&
      window.failures >= this.policy.threshold
    );
  }

  clear(identifierKey: string): void {
    this.windows.delete(hashKey(identifierKey));
  }

  recordFailure(identifierKey: string, now: Date): void {
    this.dropExpiredWhenLarge(now.getTime());
    const key = hashKey(identifierKey);
    const existing = this.windows.get(key);
    if (existing && existing.windowEndsAt > now.getTime()) {
      existing.failures += 1;
      return;
    }
    const windowEndsAt = now.getTime() + this.policy.durationMinutes * MILLISECONDS_PER_MINUTE;
    this.windows.set(key, { failures: 1, windowEndsAt });
  }

  private dropExpiredWhenLarge(nowMilliseconds: number): void {
    if (this.windows.size < SWEEP_THRESHOLD) {
      return;
    }
    for (const [key, window] of this.windows) {
      if (window.windowEndsAt <= nowMilliseconds) {
        this.windows.delete(key);
      }
    }
  }
}

function hashKey(identifierKey: string): string {
  return createHash('sha256').update(identifierKey).digest('hex');
}
