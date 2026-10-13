import { normaliseGhanaPhone } from '../../../shared/phone/index.js';

export function buildWaMeLink(phone: string, text?: string): string {
  const digits = normaliseGhanaPhone(phone).replace('+', '');
  const base = `https://wa.me/${digits}`;
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}
