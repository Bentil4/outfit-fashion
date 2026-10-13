import { PhoneNumberError } from './phone-number.error.js';

const COUNTRY_CODE = '233';
const NATIONAL_NUMBER_LENGTH = 9;
const MOBILE_NETWORK_PREFIXES = new Set([
  '20',
  '23',
  '24',
  '25',
  '26',
  '27',
  '28',
  '50',
  '53',
  '54',
  '55',
  '56',
  '57',
  '59',
]);

export function normaliseGhanaPhone(input: string): string {
  const nationalNumber = extractNationalNumber(input.replace(/[\s\-().]/g, ''));
  if (!isGhanaMobileNumber(nationalNumber)) {
    throw new PhoneNumberError();
  }
  return `+${COUNTRY_CODE}${nationalNumber}`;
}

export function isValidGhanaPhone(input: string): boolean {
  try {
    normaliseGhanaPhone(input);
    return true;
  } catch {
    return false;
  }
}

function extractNationalNumber(compact: string): string {
  const withoutPlus = compact.replace(/^\+/, '').replace(/^00(?=233)/, '');
  if (withoutPlus.startsWith(COUNTRY_CODE)) {
    return withoutPlus.slice(COUNTRY_CODE.length);
  }
  return withoutPlus.startsWith('0') ? withoutPlus.slice(1) : withoutPlus;
}

function isGhanaMobileNumber(nationalNumber: string): boolean {
  return (
    /^\d+$/.test(nationalNumber) &&
    nationalNumber.length === NATIONAL_NUMBER_LENGTH &&
    MOBILE_NETWORK_PREFIXES.has(nationalNumber.slice(0, 2))
  );
}
