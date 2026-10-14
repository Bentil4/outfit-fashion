export interface RateLimitPolicy {
  maxAttempts: number;
  windowSeconds: number;
}

export interface RateLimiter {
  isAllowed(key: string, now?: Date): boolean;
}

interface WindowCounter {
  windowEndsAt: number;
  attempts: number;
}

const SWEEP_THRESHOLD = 1000;

export class FixedWindowRateLimiter implements RateLimiter {
  private readonly counters = new Map<string, WindowCounter>();

  constructor(private readonly policy: RateLimitPolicy) {}

  isAllowed(key: string, now: Date = new Date()): boolean {
    const counter = this.currentCounter(key, now.getTime());
    counter.attempts += 1;
    return counter.attempts <= this.policy.maxAttempts;
  }

  private currentCounter(key: string, nowMilliseconds: number): WindowCounter {
    this.dropExpiredWhenLarge(nowMilliseconds);
    const existing = this.counters.get(key);
    if (existing && existing.windowEndsAt > nowMilliseconds) {
      return existing;
    }
    const fresh = { windowEndsAt: nowMilliseconds + this.policy.windowSeconds * 1000, attempts: 0 };
    this.counters.set(key, fresh);
    return fresh;
  }

  private dropExpiredWhenLarge(nowMilliseconds: number): void {
    if (this.counters.size < SWEEP_THRESHOLD) {
      return;
    }
    for (const [key, counter] of this.counters) {
      if (counter.windowEndsAt <= nowMilliseconds) {
        this.counters.delete(key);
      }
    }
  }
}
