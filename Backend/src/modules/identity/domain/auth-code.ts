import { createHmac, randomInt, timingSafeEqual } from 'node:crypto';

const CODE_DIGITS = 6;
const MILLISECONDS_PER_MINUTE = 60_000;

export function generateCode(): string {
  return randomInt(0, 10 ** CODE_DIGITS)
    .toString()
    .padStart(CODE_DIGITS, '0');
}

// Keyed with the pending token, which only the client holds, so a leaked table cannot be
// brute-forced offline across the million possible codes.
export function hashCode(code: string, pendingToken: string): string {
  return createHmac('sha256', pendingToken).update(code).digest('hex');
}

export function codeMatchesHash(input: { code: string; pendingToken: string; hash: string }) {
  const actual = Buffer.from(hashCode(input.code, input.pendingToken));
  const expected = Buffer.from(input.hash);
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

export function addMinutes(from: Date, minutes: number): Date {
  return new Date(from.getTime() + minutes * MILLISECONDS_PER_MINUTE);
}

export function secondsUntilResendAllowed(input: {
  codeCreatedAt: Date;
  now: Date;
  cooldownSeconds: number;
}): number {
  const elapsedSeconds = (input.now.getTime() - input.codeCreatedAt.getTime()) / 1000;
  return Math.max(0, Math.ceil(input.cooldownSeconds - elapsedSeconds));
}
