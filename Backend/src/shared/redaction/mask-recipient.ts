const MASK_CHARACTER = '*';
const VISIBLE_PREFIX_LENGTH = 4;
const VISIBLE_SUFFIX_LENGTH = 3;

export function maskRecipient(value: string): string {
  const atIndex = value.indexOf('@');
  return atIndex > 0 ? maskEmail(value, atIndex) : maskPhone(value);
}

function maskEmail(value: string, atIndex: number): string {
  return `${value[0]}${MASK_CHARACTER.repeat(3)}${value.slice(atIndex)}`;
}

function maskPhone(value: string): string {
  if (value.length <= VISIBLE_PREFIX_LENGTH + VISIBLE_SUFFIX_LENGTH) {
    return MASK_CHARACTER.repeat(value.length);
  }
  const hiddenLength = value.length - VISIBLE_PREFIX_LENGTH - VISIBLE_SUFFIX_LENGTH;
  return `${value.slice(0, VISIBLE_PREFIX_LENGTH)}${MASK_CHARACTER.repeat(hiddenLength)}${value.slice(-VISIBLE_SUFFIX_LENGTH)}`;
}
