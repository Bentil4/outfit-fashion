import { ConfigurationError, loadConfig } from './load-config.js';

const VALID_ENV = {
  DATABASE_URL: 'postgresql://u:p@localhost:5433/db',
  SITE_URL: 'http://localhost:4200',
  NOTIFICATION_ADAPTER: 'stub',
  S3_ENDPOINT: 'http://localhost:9000',
  S3_BUCKET: 'bucket',
  S3_ACCESS_KEY: 'key',
  S3_SECRET_KEY: 'secret',
};

describe('loadConfig', () => {
  it('returns typed values with defaults applied', () => {
    const config = loadConfig(VALID_ENV);
    expect(config).toMatchObject({ nodeEnv: 'development', port: 3000, logLevel: 'info' });
  });

  it('names the missing variable', () => {
    const incomplete: Record<string, string> = { ...VALID_ENV };
    delete incomplete.DATABASE_URL;
    expect(() => loadConfig(incomplete)).toThrow(/DATABASE_URL is required/);
  });

  it('names an invalid variable', () => {
    expect(() => loadConfig({ ...VALID_ENV, PORT: 'abc' })).toThrow(/PORT must be an integer/);
    expect(() => loadConfig({ ...VALID_ENV, DATABASE_URL: 'mysql://x' })).toThrow(/DATABASE_URL/);
  });

  it('refuses the stub notification adapter in production', () => {
    const production = {
      ...VALID_ENV,
      NODE_ENV: 'production',
      SENTRY_DSN: 'https://x@sentry.io/1',
    };
    expect(() => loadConfig(production)).toThrow(ConfigurationError);
    expect(() => loadConfig(production)).toThrow(/NOTIFICATION_ADAPTER/);
  });

  it('accepts a real adapter in production when Sentry is configured', () => {
    const production = {
      ...VALID_ENV,
      NODE_ENV: 'production',
      NOTIFICATION_ADAPTER: 'whatsapp',
      SENTRY_DSN: 'https://x@sentry.io/1',
    };
    expect(loadConfig(production).nodeEnv).toBe('production');
  });

  it('requires SENTRY_DSN in production', () => {
    const production = { ...VALID_ENV, NODE_ENV: 'production', NOTIFICATION_ADAPTER: 'whatsapp' };
    expect(() => loadConfig(production)).toThrow(/SENTRY_DSN/);
  });
});
