import { maskPhoneForDisplay } from './masked-phone.js';

describe('maskPhoneForDisplay', () => {
  it('shows the network prefix and last four digits', () => {
    expect(maskPhoneForDisplay('+233241234567')).toBe('024 *** 4567');
    expect(maskPhoneForDisplay('+233501112222')).toBe('050 *** 2222');
  });
});
