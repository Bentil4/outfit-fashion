export const CURRENCY_PREFIX = 'GH₵';

const THOUSANDS_SEPARATOR_PATTERN = /\B(?=(\d{3})+(?!\d))/g;

export function isValidPesewas(value: unknown): value is number {
  return (
    typeof value === 'number' && Number.isSafeInteger(value) && value >= 0 && !Object.is(value, -0)
  );
}

// Splits the decimal string so no float division ever touches a money amount.
export function formatPesewas(value: unknown): string | null {
  if (!isValidPesewas(value)) {
    return null;
  }
  const digits = String(value).padStart(3, '0');
  const cedis = digits.slice(0, -2).replace(THOUSANDS_SEPARATOR_PATTERN, ',');
  const pesewas = digits.slice(-2);
  return pesewas === '00'
    ? `${CURRENCY_PREFIX} ${cedis}`
    : `${CURRENCY_PREFIX} ${cedis}.${pesewas}`;
}
