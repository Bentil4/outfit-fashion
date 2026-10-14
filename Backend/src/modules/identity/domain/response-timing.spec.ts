import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { waitUntilElapsed } from './response-timing.js';

describe('waitUntilElapsed', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('waits only for the time that is left', async () => {
    const startedAt = Date.now();
    jest.advanceTimersByTime(100);
    let finished = false;
    const waiting = waitUntilElapsed(startedAt, 400).then(() => {
      finished = true;
    });
    await jest.advanceTimersByTimeAsync(299);
    expect(finished).toBe(false);
    await jest.advanceTimersByTimeAsync(1);
    await waiting;
    expect(finished).toBe(true);
  });

  it('does not wait when the minimum has already passed', async () => {
    const startedAt = Date.now();
    jest.advanceTimersByTime(500);
    await waitUntilElapsed(startedAt, 400);
    expect(jest.getTimerCount()).toBe(0);
  });
});
