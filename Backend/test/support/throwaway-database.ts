import { execFileSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import pg from 'pg';

export const DEFAULT_ADMIN_URL = 'postgresql://outfits:outfits_local_dev@localhost:5433/postgres';

export interface MigratedDatabase {
  adminUrl: string;
  name: string;
  url: string;
}

export function resolveAdminUrl(): string {
  return process.env.TEST_DATABASE_ADMIN_URL ?? DEFAULT_ADMIN_URL;
}

export async function createMigratedDatabase(adminUrl: string): Promise<MigratedDatabase> {
  const name = `outfits_test_${randomUUID().replaceAll('-', '')}`;
  await runAdminStatement(adminUrl, `CREATE DATABASE ${name}`);
  const url = withDatabase(adminUrl, name);
  try {
    applyMigrations(url);
  } catch (error) {
    await dropDatabase(adminUrl, name);
    throw error;
  }
  return { adminUrl, name, url };
}

export function dropDatabase(adminUrl: string, name: string): Promise<void> {
  return runAdminStatement(adminUrl, `DROP DATABASE IF EXISTS ${name} WITH (FORCE)`);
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

export default async function createThrowawayDatabase(): Promise<void> {
  const database = await createMigratedDatabase(resolveAdminUrl());
  process.env.THROWAWAY_ADMIN_URL = database.adminUrl;
  process.env.THROWAWAY_DATABASE_NAME = database.name;
  process.env.THROWAWAY_DATABASE_URL = database.url;
}
