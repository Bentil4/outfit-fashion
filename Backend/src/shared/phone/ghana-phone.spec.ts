import { PhoneNumberError, isValidGhanaPhone, normaliseGhanaPhone } from './index.js';

describe('normaliseGhanaPhone', () => {
  it.each(['024 123 4567', '0241234567', '+233241234567', '233 24 123 4567', '+233 (24) 123-4567'])(
    'turns %s into +233241234567',
    (input) => {
      expect(normaliseGhanaPhone(input)).toBe('+233241234567');
    },
  );

  it('accepts the 00233 international prefix', () => {
    expect(normaliseGhanaPhone('00233241234567')).toBe('+233241234567');
  });

  it.each([
    ['too short', '024123456'],
    ['too long', '02412345678'],
    ['letters', '024 abc 4567'],
    ['non-Ghana country code', '+2348012345678'],
    ['unassigned prefix', '0111234567'],
    ['empty', ''],
    ['digits missing national number', '+233'],
  ])('rejects %s', (_label, input) => {
    expect(() => normaliseGhanaPhone(input)).toThrow(PhoneNumberError);
  });

  it('reports validity without throwing', () => {
    expect(isValidGhanaPhone('0241234567')).toBe(true);
    expect(isValidGhanaPhone('12345')).toBe(false);
  });
});
