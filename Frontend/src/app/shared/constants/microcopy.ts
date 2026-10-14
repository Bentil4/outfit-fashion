export const DELIVERY_FEE_NOTICE = 'Delivery fee: confirmed by phone after you order';

export const SKIP_LINK_LABEL = 'Skip to main content';

export const REQUIRED_LABEL = 'required';

export const ERROR_SUMMARY_HEADING = 'There is a problem';

export const SIGN_IN_COPY = {
  loginTitle: 'Sign in',
  identifierLabel: 'Email or phone',
  passwordLabel: 'Password',
  showPassword: 'Show password',
  hidePassword: 'Hide password',
  forgotPassword: 'Forgot password?',
  submit: 'Sign in',
  identifierRequired: 'Enter your email or phone.',
  passwordRequired: 'Enter your password.',
  verifyTitle: 'Enter your WhatsApp code',
  codeLabel: 'WhatsApp code',
  codeRequired: 'Enter the code we sent you.',
  codeNotRight: 'That code is not right.',
  sentTo: (maskedPhone: string) => `Sent to WhatsApp on ${maskedPhone}`,
  verifySubmit: 'Continue',
  backToSignIn: 'Back to sign in',
  resendLabel: 'Send a new code',
  resendWait: (seconds: number) =>
    `You can ask for a new code in ${seconds} ${seconds === 1 ? 'second' : 'seconds'}.`,
  resendSent: 'A new code was sent.',
  fallbackError: 'Something went wrong. Try again in a moment.',
} as const;

export const RESET_PASSWORD_COPY = {
  forgotTitle: 'Forgot your password?',
  forgotIntro: 'Enter your email or phone. We will send a code on WhatsApp.',
  forgotSubmit: 'Send code',
  haveCode: 'I have a code',
  resetTitle: 'Choose a new password',
  resetIntro: 'Enter the code we sent on WhatsApp, then choose a new password.',
  newPasswordLabel: 'New password',
  confirmPasswordLabel: 'Confirm new password',
  passwordRules: 'At least 12 characters, and different from your current password.',
  showNewPassword: 'Show new password',
  hideNewPassword: 'Hide new password',
  showConfirmation: 'Show password confirmation',
  hideConfirmation: 'Hide password confirmation',
  submit: 'Change password',
  newPasswordRequired: 'Enter a new password.',
  confirmRequired: 'Enter the new password again.',
  mismatch: 'The two passwords do not match.',
  codeExpired: 'Too many wrong tries. Send a new code.',
  success: 'Your password was changed. Sign in with the new password.',
} as const;
