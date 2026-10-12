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

  it('does not mutate its input', () => {
    const input = { phone: '+233201234567' };
    redactPii(input);
    expect(input.phone).toBe('+233201234567');
  });
});
