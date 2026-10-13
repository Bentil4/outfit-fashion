const SECRET_KEY_PATTERN = /password|hash|token|secret|^(auth|otp|verification)?code$/i;

export function stripSecrets(value: Record<string, unknown>): Record<string, unknown> {
  return Object.fromEntries(
    Object.entries(value)
      .filter(([key]) => !SECRET_KEY_PATTERN.test(key))
      .map(([key, entry]) => [key, stripNested(entry)]),
  );
}

function stripNested(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(stripNested);
  }
  const isPlainObject = typeof value === 'object' && value !== null && isPlain(value);
  return isPlainObject ? stripSecrets(value as Record<string, unknown>) : value;
}

function isPlain(value: object): boolean {
  const prototype = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}
