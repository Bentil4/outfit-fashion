import { createInterface } from 'node:readline/promises';
import { Writable } from 'node:stream';
import { IdentityInputError } from '../../src/modules/identity/domain/identity-input-error.js';

export interface InputRequest {
  flagValue?: string;
  envValue?: string;
  question: string;
  secret?: boolean;
}

export async function resolveInput(request: InputRequest): Promise<string> {
  const provided = request.flagValue ?? request.envValue;
  if (provided) {
    return provided;
  }
  if (!process.stdin.isTTY) {
    throw new IdentityInputError(`Missing value: ${request.question} (no terminal to ask on).`);
  }
  return request.secret ? promptNewSecret(request.question) : promptVisible(request.question);
}

async function promptNewSecret(question: string): Promise<string> {
  const first = await promptHidden(question);
  if (first !== (await promptHidden(`Confirm ${question.toLowerCase()}`))) {
    throw new IdentityInputError('The passwords do not match.');
  }
  return first;
}

async function promptVisible(question: string): Promise<string> {
  const readline = createInterface({ input: process.stdin, output: process.stdout });
  try {
    return (await readline.question(`${question}: `)).trim();
  } finally {
    readline.close();
  }
}

async function promptHidden(question: string): Promise<string> {
  let muted = false;
  const output = new Writable({
    write(chunk, _encoding, done) {
      if (!muted) {
        process.stdout.write(chunk);
      }
      done();
    },
  });
  const readline = createInterface({ input: process.stdin, output, terminal: true });
  try {
    process.stdout.write(`${question}: `);
    muted = true;
    return await readline.question('');
  } finally {
    readline.close();
    process.stdout.write('\n');
  }
}
