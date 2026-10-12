import pino from 'pino';
import type { Logger } from 'pino';
import { redactPii } from '../redaction/index.js';

export function createLogger(level: string): Logger {
  return pino({
    level,
    base: undefined,
    timestamp: pino.stdTimeFunctions.isoTime,
    formatters: {
      log: (entry) => redactPii(entry) as Record<string, unknown>,
    },
  });
}
