import { PhoneNumberError } from '../../../shared/phone/index.js';
import { buildWaMeLink } from './wa-me-link.js';

describe('buildWaMeLink', () => {
  it('drops the plus sign and encodes spaces and ampersands in the text', () => {
    expect(buildWaMeLink('+233241234567', 'Order OF-1042 & more')).toBe(
      'https://wa.me/233241234567?text=Order%20OF-1042%20%26%20more',
    );
  });

  it('normalises a local Ghana number', () => {
    expect(buildWaMeLink('024 123 4567')).toBe('https://wa.me/233241234567');
  });

  it('encodes accents, line breaks and emoji-free symbols safely', () => {
    expect(buildWaMeLink('0241234567', 'Café?\n100%=ok#1')).toBe(
      'https://wa.me/233241234567?text=Caf%C3%A9%3F%0A100%25%3Dok%231',
    );
  });

  it('rejects a number that is not a Ghana mobile number', () => {
    expect(() => buildWaMeLink('12345', 'hi')).toThrow(PhoneNumberError);
  });
});
