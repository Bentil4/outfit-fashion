import { REDACTED, redactPii } from './redact.js';

describe('redactPii', () => {
  it('masks name, phone and address fields at any depth', () => {
    const result = redactPii({
      orderRef: 'OF-1042',
      customer: { fullName: 'Ama Mensah', phone: '+233201234567', deliveryAddress: 'Accra' },
      lines: [{ landmark: 'near the mall', quantity: 2 }],
    });
    expect(result).toEqual({
      orderRef: 'OF-1042',
      customer: { fullName: REDACTED, phone: REDACTED, deliveryAddress: REDACTED },
      lines: [{ landmark: REDACTED, quantity: 2 }],
    });
  });

  it('masks secrets and tokens', () => {
    expect(redactPii({ publicToken: 'abc', sessionId: 's', code: '1234', status: 'ok' })).toEqual({
      publicToken: REDACTED,
      sessionId: REDACTED,
      code: REDACTED,
      status: 'ok',
    });
  });

  it('masks keys that merely contain a sensitive word', () => {
    expect(
      redactPii({
        phoneNumber: '1',
        address_line_1: 'x',
        addressLine2: 'y',
        tokenHash: 'z',
        ok: 1,
      }),
    ).toEqual({
      phoneNumber: REDACTED,
      address_line_1: REDACTED,
      addressLine2: REDACTED,
      tokenHash: REDACTED,
      ok: 1,
    });
  });

  it('keeps the error type and stack frames but hides its message', () => {
    const error = new TypeError('no customer Ama Mensah');
    const result = redactPii({ err: error }) as { err: Record<string, unknown> };
    expect(result.err).toMatchObject({ type: 'TypeError', message: REDACTED });
    expect(result.err.stack).not.toContain('Ama Mensah');
  });

  it('does not mutate its input', () => {
    const input = { phone: '+233201234567' };
    redactPii(input);
    expect(input.phone).toBe('+233201234567');
  });

  it('hides a repeated message everywhere in the stack and tolerates an empty one', () => {
    const repeated = new Error('Ama Mensah');
    repeated.stack = 'Error: Ama Mensah\n    at Ama Mensah (file.ts:1:1)';
    const empty = redactPii({ err: new Error('') }) as { err: { stack: string } };
    expect((redactPii({ err: repeated }) as { err: { stack: string } }).err.stack).not.toContain(
      'Ama',
    );
    expect(empty.err.stack).not.toContain(REDACTED);
  });

  it('masks a recipient key wholesale', () => {
    expect(redactPii({ recipient: { phone: '+233241234567' } })).toEqual({ recipient: REDACTED });
  });
});
