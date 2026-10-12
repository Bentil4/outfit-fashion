import pg from 'pg';

export default async function dropThrowawayDatabase(): Promise<void> {
  const { THROWAWAY_ADMIN_URL: adminUrl, THROWAWAY_DATABASE_NAME: databaseName } = process.env;
  if (!adminUrl || !databaseName) {
    return;
  }
  const client = new pg.Client({ connectionString: adminUrl });
  await client.connect();
  try {
    await client.query(`DROP DATABASE IF EXISTS ${databaseName} WITH (FORCE)`);
  } finally {
    await client.end();
  }
}
