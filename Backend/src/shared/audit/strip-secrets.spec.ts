import { stripSecrets } from './strip-secrets.js';

describe('stripSecrets', () => {
  it('removes password hashes, codes and tokens at any depth', () => {
    const result = stripSecrets({
      role: 'admin',
      passwordHash: '$argon2id$x',
      code: '123456',
      codeHash: 'abc',
      sessionToken: 't',
      nested: { token: 'x', keep: 1, list: [{ secret: 's', ok: true }] },
    });
    expect(result).toEqual({ role: 'admin', nested: { keep: 1, list: [{ ok: true }] } });
  });

  it('strips objects that have no prototype', () => {
    const bare = Object.assign(Object.create(null), { token: 't', keep: 1 });
    expect(stripSecrets({ nested: bare })).toEqual({ nested: { keep: 1 } });
  });

  it('keeps unrelated keys such as a discount code', () => {
    expect(stripSecrets({ discountCode: 'SAVE10' })).toEqual({ discountCode: 'SAVE10' });
  });
});
