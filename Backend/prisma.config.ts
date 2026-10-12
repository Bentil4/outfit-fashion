import { config as loadDotenv } from 'dotenv';
import { defineConfig } from 'prisma/config';

loadDotenv({ path: ['.env', '../.env'], quiet: true });

const OFFLINE_PLACEHOLDER_URL = 'postgresql://placeholder:placeholder@localhost:5432/placeholder';

const OFFLINE_COMMANDS = ['generate', 'validate', 'format'];

function resolveDatabaseUrl(): string {
  const url = process.env.DATABASE_URL;
  if (url) {
    return url;
  }
  if (OFFLINE_COMMANDS.some((command) => process.argv.includes(command))) {
    return OFFLINE_PLACEHOLDER_URL;
  }
  throw new Error('DATABASE_URL is required for this Prisma command.');
}

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations' },
  datasource: { url: resolveDatabaseUrl() },
});
