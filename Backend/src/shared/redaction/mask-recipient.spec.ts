import { maskRecipient } from './mask-recipient.js';

describe('maskRecipient', () => {
  it('keeps only the country prefix and last three digits of a phone number', () => {
    expect(maskRecipient('+233241234567')).toBe('+233******567');
  });

  it('keeps the first letter and the domain of an email address', () => {
    expect(maskRecipient('ama.mensah@example.com')).toBe('a***@example.com');
  });

  it('hides a value too short to partially reveal', () => {
    expect(maskRecipient('12345')).toBe('*****');
  });
});
