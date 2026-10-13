import type { RawEnvironment } from './app-config.js';

export class EnvironmentProblems {
  private readonly problems: string[] = [];

  add(variable: string, reason: string): void {
    this.problems.push(`${variable} ${reason}`);
  }

  get isEmpty(): boolean {
    return this.problems.length === 0;
  }

  toMessage(): string {
    return `Invalid environment configuration: ${this.problems.join('; ')}`;
  }
}

export interface ReaderContext {
  env: RawEnvironment;
  problems: EnvironmentProblems;
}

export function readText(context: ReaderContext, name: string, fallback?: string): string {
  const value = context.env[name]?.trim() || fallback;
  if (!value) {
    context.problems.add(name, 'is required but missing');
    return '';
  }
  return value;
}

export function readOptionalText(context: ReaderContext, name: string): string | undefined {
  return context.env[name]?.trim() || undefined;
}

export interface ChoiceOptions<T extends string> {
  name: string;
  choices: readonly T[];
  fallback?: T;
}

export function readChoice<T extends string>(
  context: ReaderContext,
  { name, choices, fallback }: ChoiceOptions<T>,
): T {
  const value = readText(context, name, fallback);
  if (value && !choices.includes(value as T)) {
    context.problems.add(name, `must be one of: ${choices.join(', ')}`);
  }
  return value as T;
}

export function readPort(context: ReaderContext, name: string, fallback: string): number {
  const value = Number(readText(context, name, fallback));
  if (!Number.isInteger(value) || value < 1 || value > 65535) {
    context.problems.add(name, 'must be an integer between 1 and 65535');
  }
  return value;
}

export function readUrl(
  context: ReaderContext,
  name: string,
  allowedProtocols: readonly string[],
): string {
  const value = readText(context, name);
  if (value && !hasAllowedProtocol(value, allowedProtocols)) {
    context.problems.add(name, `must be a valid URL (${allowedProtocols.join(' or ')})`);
  }
  return value;
}

export function readHttpsUrl(
  context: ReaderContext,
  { name, fallback }: { name: string; fallback: string },
): string {
  const value = readText(context, name, fallback);
  if (value && !hasAllowedProtocol(value, ['https:'])) {
    context.problems.add(name, 'must be a valid URL (https)');
  }
  return value;
}

function hasAllowedProtocol(value: string, allowedProtocols: readonly string[]): boolean {
  try {
    return allowedProtocols.includes(new URL(value).protocol);
  } catch {
    return false;
  }
}

export function readPositiveInteger(
  context: ReaderContext,
  name: string,
  fallback: string,
): number {
  const value = Number(readText(context, name, fallback));
  if (!Number.isInteger(value) || value < 1) {
    context.problems.add(name, 'must be a positive integer');
  }
  return value;
}

export function readBoolean(context: ReaderContext, name: string, fallback: boolean): boolean {
  const value = readOptionalText(context, name)?.toLowerCase();
  if (value === undefined) {
    return fallback;
  }
  if (value !== 'true' && value !== 'false') {
    context.problems.add(name, 'must be true or false');
  }
  return value === 'true';
}

export function readChoiceList<T extends string>(
  context: ReaderContext,
  { name, choices, fallback }: { name: string; choices: readonly T[]; fallback: string },
): T[] {
  const items = readText(context, name, fallback)
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
  const unique = [...new Set(items)];
  if (unique.some((item) => !choices.includes(item as T))) {
    context.problems.add(name, `must be a comma-separated list of: ${choices.join(', ')}`);
  }
  return unique as T[];
}
