import { IdentityInputError } from '../../src/modules/identity/domain/identity-input-error.js';
import { PhoneNumberError } from '../../src/shared/phone/index.js';

export async function runCli(main: () => Promise<string>): Promise<void> {
  try {
    process.stdout.write(`${await main()}\n`);
  } catch (error) {
    process.stderr.write(`${describeFailure(error)}\n`);
    process.exitCode = 1;
  }
}

// Only messages written for operators are shown; anything else may carry secrets.
function describeFailure(error: unknown): string {
  const isExpected = error instanceof IdentityInputError || error instanceof PhoneNumberError;
  return isExpected
    ? error.message
    : 'The command failed unexpectedly. Check the database and configuration.';
}
