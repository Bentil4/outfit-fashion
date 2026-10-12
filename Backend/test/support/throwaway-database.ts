import { execFileSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import pg from 'pg';

const DEFAULT_ADMIN_URL = 'postgresql://outfits:outfits_local_dev@localhost:5433/postgres';

export default async function createMigratedDatabase(): Promise<void> {
  const adminUrl = process.env.TEST_DATABASE_ADMIN_URL ?? DEFAULT_ADMIN_URL;
  const databaseName = `outfits_test_${randomUUID().replaceAll('-', '')}`;
  await runAdminStatement(adminUrl, `CREATE DATABASE ${databaseName}`);
  process.env.THROWAWAY_ADMIN_URL = adminUrl;
  process.env.THROWAWAY_DATABASE_NAME = databaseName;
  process.env.THROWAWAY_DATABASE_URL = withDatabase(adminUrl, databaseName);
  try {
    applyMigrations(process.env.THROWAWAY_DATABASE_URL);
  } catch (error) {
    await runAdminStatement(adminUrl, `DROP DATABASE IF EXISTS ${databaseName} WITH (FORCE)`);
    throw error;
  }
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
