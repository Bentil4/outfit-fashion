import { execFileSync } from 'node:child_process';
import pg from 'pg';
import type { TestProject } from 'vitest/node';
import { generateUuidV7 } from '../../src/shared/ids/index.js';

const DEFAULT_ADMIN_URL = 'postgresql://outfits:outfits_local_dev@localhost:5433/postgres';

declare module 'vitest' {
  export interface ProvidedContext {
    databaseUrl: string;
  }
}

export default async function setup(project: TestProject): Promise<() => Promise<void>> {
  const adminUrl = process.env.TEST_DATABASE_ADMIN_URL ?? DEFAULT_ADMIN_URL;
  const databaseName = `outfits_test_${generateUuidV7().replaceAll('-', '')}`;
  await runAdminStatement(adminUrl, `CREATE DATABASE ${databaseName}`);
  const databaseUrl = withDatabase(adminUrl, databaseName);
  applyMigrations(databaseUrl);
  project.provide('databaseUrl', databaseUrl);
  return () => runAdminStatement(adminUrl, `DROP DATABASE IF EXISTS ${databaseName} WITH (FORCE)`);
}

function withDatabase(adminUrl: string, databaseName: string): string {
  const url = new URL(adminUrl);
  url.pathname = `/${databaseName}`;
  return url.toString();
}

function applyMigrations(databaseUrl: string): void {
  execFileSync('npx', ['prisma', 'migrate', 'deploy'], {
    env: { ...process.env, DATABASE_URL: databaseUrl },
    stdio: 'inherit',
  });
}

async function runAdminStatement(adminUrl: string, statement: string): Promise<void> {
  const client = new pg.Client({ connectionString: adminUrl });
  await client.connect();
  try {
    await client.query(statement);
  } finally {
    await client.end();
  }
}
