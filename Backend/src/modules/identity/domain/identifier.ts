import { isValidGhanaPhone, normaliseGhanaPhone } from '../../../shared/phone/index.js';

export type UserIdentifier = { email: string } | { phone: string };

// One key per account however the identifier was typed, for in-memory counters.
export function normalisedIdentifierKey(raw: string): string {
  return JSON.stringify(parseIdentifier(raw) ?? raw.trim().toLowerCase());
}

export function parseIdentifier(raw: string): UserIdentifier | null {
  const trimmed = raw.trim();
  if (trimmed.includes('@')) {
    return { email: trimmed.toLowerCase() };
  }
  return isValidGhanaPhone(trimmed) ? { phone: normaliseGhanaPhone(trimmed) } : null;
}
