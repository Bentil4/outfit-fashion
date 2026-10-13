export const PASSWORD_MAX_LENGTH = 128;

export type PasswordRuleViolation = 'too_short' | 'too_long' | 'same_as_current';

export function findLengthViolation(
  password: string,
  minimumLength: number,
): PasswordRuleViolation | null {
  if (password.length < minimumLength) {
    return 'too_short';
  }
  return password.length > PASSWORD_MAX_LENGTH ? 'too_long' : null;
}

export function describeViolation(violation: PasswordRuleViolation, minimumLength: number): string {
  const messages: Record<PasswordRuleViolation, string> = {
    too_short: `The password must be at least ${minimumLength} characters.`,
    too_long: `The password must be at most ${PASSWORD_MAX_LENGTH} characters.`,
    same_as_current: 'Choose a password that is different from your current one.',
  };
  return messages[violation];
}
