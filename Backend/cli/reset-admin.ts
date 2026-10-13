import { parseArgs } from 'node:util';
import { readProcessEnvironment } from '../src/shared/config/index.js';
import { openAdminAccounts } from './support/open-admin-accounts.js';
import { resolveInput } from './support/prompts.js';
import { runCli } from './support/run-cli.js';

async function resetAdmin(): Promise<string> {
  const { values } = parseArgs({ options: { identifier: { type: 'string' } } });
  const env = readProcessEnvironment();
  const identifier = await resolveInput({
    flagValue: values.identifier,
    envValue: env.ADMIN_IDENTIFIER,
    question: 'Admin email or phone',
  });
  const password = await resolveInput({
    envValue: env.ADMIN_PASSWORD,
    question: 'New password',
    secret: true,
  });
  const { accounts, close } = openAdminAccounts();
  try {
    const userId = await accounts.resetAdminPassword({ identifier, password });
    return `Admin password reset and sessions revoked. User id: ${userId}`;
  } finally {
    await close();
  }
}

await runCli(resetAdmin);
