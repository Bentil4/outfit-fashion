import pino from 'pino';
import type { DestinationStream, Logger } from 'pino';
import { redactPii } from '../redaction/index.js';

export function createLogger(level: string, destination?: DestinationStream): Logger {
  return pino(
    {
      level,
      base: undefined,
      timestamp: pino.stdTimeFunctions.isoTime,
      formatters: {
        log: (entry) => redactPii(entry) as Record<string, unknown>,
      },
    },
    destination,
  );
}
