import { parseArgs } from 'node:util';
import { readProcessEnvironment } from '../src/shared/config/index.js';
import { openAdminAccounts } from './support/open-admin-accounts.js';
import { resolveInput } from './support/prompts.js';
import { runCli } from './support/run-cli.js';

async function createAdmin(): Promise<string> {
  const { values } = parseArgs({
    options: {
      name: { type: 'string' },
      phone: { type: 'string' },
      email: { type: 'string' },
      force: { type: 'boolean', default: false },
    },
  });
  const env = readProcessEnvironment();
  const fullName = await resolveInput({
    flagValue: values.name,
    envValue: env.ADMIN_FULL_NAME,
    question: 'Full name',
  });
  const phone = await resolveInput({
    flagValue: values.phone,
    envValue: env.ADMIN_PHONE,
    question: 'Mobile phone',
  });
  const password = await resolveInput({
    envValue: env.ADMIN_PASSWORD,
    question: 'Password',
    secret: true,
  });
  const email = values.email ?? env.ADMIN_EMAIL;
  const { accounts, close } = openAdminAccounts();
  try {
    const userId = await accounts.createAdmin(
      { fullName, phone, email, password },
      { force: values.force },
    );
    return `Admin created. User id: ${userId}`;
  } finally {
    await close();
  }
}

await runCli(createAdmin);
