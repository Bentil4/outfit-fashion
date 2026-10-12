import { createLogger } from './create-logger.js';

describe('createLogger', () => {
  it('writes no customer PII to the log output', () => {
    const lines: string[] = [];
    const logger = createLogger('info', { write: (line: string) => lines.push(line) });
    logger.info({ customer: { fullName: 'Ama Mensah', phoneNumber: '+233201234567' } }, 'order');
    expect(lines.join('')).not.toMatch(/Ama Mensah|233201234567/);
  });

  it('redacts the message of a logged error', () => {
    const lines: string[] = [];
    const logger = createLogger('info', { write: (line: string) => lines.push(line) });
    logger.error({ err: new Error('failed for Ama Mensah') }, 'unhandled server error');
    expect(lines.join('')).not.toMatch(/Ama Mensah/);
  });
});
