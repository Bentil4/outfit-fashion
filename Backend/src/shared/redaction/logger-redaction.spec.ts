import { Writable } from 'node:stream';
import pino from 'pino';
import { redactPii } from './redact.js';

describe('logger redaction', () => {
  it('writes no PII when the pino formatter applies redactPii', () => {
    const lines: string[] = [];
    const sink = new Writable({
      write(chunk, _encoding, done) {
        lines.push(String(chunk));
        done();
      },
    });
    const logger = pino(
      { formatters: { log: (entry) => redactPii(entry) as Record<string, unknown> } },
      sink,
    );
    logger.info({ phone: '+233201234567', customerName: 'Ama' }, 'order placed');
    expect(lines.join('')).not.toContain('233201234567');
    expect(lines.join('')).not.toContain('Ama');
  });
});
