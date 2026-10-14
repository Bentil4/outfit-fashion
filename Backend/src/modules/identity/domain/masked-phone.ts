const COUNTRY_CODE_LENGTH = 4;
const NATIONAL_PREFIX_LENGTH = 2;
const VISIBLE_TAIL_LENGTH = 4;

// "+233241234567" becomes "024 *** 4567".
export function maskPhoneForDisplay(e164Phone: string): string {
  const national = e164Phone.slice(COUNTRY_CODE_LENGTH);
  const prefix = national.slice(0, NATIONAL_PREFIX_LENGTH);
  return `0${prefix} *** ${national.slice(-VISIBLE_TAIL_LENGTH)}`;
}
