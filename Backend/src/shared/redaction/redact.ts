export const REDACTED = '[REDACTED]';

const SENSITIVE_KEY_PATTERN =
  /name|phone|address|landmark|email|recipient|password|token|authorization|cookie|secret|sessionid|payer|discountcode|authcode|^code$/i;
const MAX_DEPTH = 8;

export function redactPii(value: unknown): unknown {
  return redactValue(value, 0);
}

function redactValue(value: unknown, depth: number): unknown {
  if (depth > MAX_DEPTH) {
    return REDACTED;
  }
  if (Array.isArray(value)) {
    return value.map((item) => redactValue(item, depth + 1));
  }
  if (value instanceof Error) {
    return {
      type: value.name,
      message: REDACTED,
      stack: redactStack(value),
    };
  }
  if (isPlainObject(value)) {
    return redactObject(value, depth);
  }
  return value;
}

function redactObject(source: Record<string, unknown>, depth: number): Record<string, unknown> {
  const result: Record<string, unknown> = {};
  for (const [key, entry] of Object.entries(source)) {
    result[key] = SENSITIVE_KEY_PATTERN.test(key) ? REDACTED : redactValue(entry, depth + 1);
  }
  return result;
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return (
    typeof value === 'object' && value !== null && Object.getPrototypeOf(value) === Object.prototype
  );
}

function redactStack(error: Error): string | undefined {
  return error.message ? error.stack?.replaceAll(error.message, REDACTED) : error.stack;
}
