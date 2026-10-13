import { parseIdentifier } from './identifier.js';

describe('parseIdentifier', () => {
  it('lowercases an email', () => {
    expect(parseIdentifier(' Owner@Shop.COM ')).toEqual({ email: 'owner@shop.com' });
  });

  it('normalises a phone', () => {
    expect(parseIdentifier('024 123 4567')).toEqual({ phone: '+233241234567' });
  });

  it('returns null for an unusable identifier', () => {
    expect(parseIdentifier('nonsense')).toBeNull();
  });
});
