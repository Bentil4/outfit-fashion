export function buildTestEnvironment(
  databaseUrl: string,
  overrides: Record<string, string> = {},
): Record<string, string> {
  return {
    NODE_ENV: 'test',
    LOG_LEVEL: 'silent',
    DATABASE_URL: databaseUrl,
    SITE_URL: 'http://localhost:4200',
    NOTIFICATION_ADAPTER: 'stub',
    NOTIFICATION_WORKER_ENABLED: 'false',
    S3_ENDPOINT: 'http://localhost:9000',
    S3_BUCKET: 'test',
    S3_ACCESS_KEY: 'test',
    S3_SECRET_KEY: 'test',
    ...overrides,
  };
}
