import { isValidGhanaPhone, normaliseGhanaPhone } from '../../../shared/phone/index.js';

export type UserIdentifier = { email: string } | { phone: string };

export function parseIdentifier(raw: string): UserIdentifier | null {
  const trimmed = raw.trim();
  if (trimmed.includes('@')) {
    return { email: trimmed.toLowerCase() };
  }
  return isValidGhanaPhone(trimmed) ? { phone: normaliseGhanaPhone(trimmed) } : null;
}
