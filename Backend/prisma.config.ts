import { config as loadDotenv } from 'dotenv';
import { defineConfig } from 'prisma/config';

loadDotenv({ path: ['.env', '../.env'], quiet: true });

const GENERATE_ONLY_PLACEHOLDER_URL =
  'postgresql://placeholder:placeholder@localhost:5432/placeholder';

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations' },
  datasource: { url: process.env.DATABASE_URL ?? GENERATE_ONLY_PLACEHOLDER_URL },
});
