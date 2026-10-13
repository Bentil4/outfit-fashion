import { PASSWORD_MAX_LENGTH, describeViolation, findLengthViolation } from './password-rules.js';

describe('password length rules', () => {
  it('accepts a password at the minimum and at the maximum', () => {
    expect(findLengthViolation('a'.repeat(12), 12)).toBeNull();
    expect(findLengthViolation('a'.repeat(PASSWORD_MAX_LENGTH), 12)).toBeNull();
  });

  it('flags a password that is too short or too long', () => {
    expect(findLengthViolation('a'.repeat(11), 12)).toBe('too_short');
    expect(findLengthViolation('a'.repeat(PASSWORD_MAX_LENGTH + 1), 12)).toBe('too_long');
  });

  it('describes each violation in plain English', () => {
    expect(describeViolation('too_short', 12)).toBe('The password must be at least 12 characters.');
    expect(describeViolation('same_as_current', 12)).toMatch(/different/);
  });
});
