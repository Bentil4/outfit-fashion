export class PhoneNumberError extends Error {
  constructor() {
    super('Enter a valid Ghana mobile number, for example 024 123 4567.');
    this.name = 'PhoneNumberError';
  }
}
