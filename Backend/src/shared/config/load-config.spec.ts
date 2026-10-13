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

const WHATSAPP_ENV = {
  NOTIFICATION_ADAPTER: 'whatsapp',
  WHATSAPP_ACCESS_TOKEN: 'token',
  WHATSAPP_PHONE_NUMBER_ID: '1234',
  WHATSAPP_TEMPLATE_LOGIN_CODE: 'login_code',
  WHATSAPP_TEMPLATE_RESET_CODE: 'reset_code',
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
      SITE_URL: 'https://shop.example',
    };
    expect(() => loadConfig(production)).toThrow(ConfigurationError);
    expect(() => loadConfig(production)).toThrow(/NOTIFICATION_ADAPTER/);
  });

  it('accepts a real adapter in production when Sentry is configured', () => {
    const production = {
      ...VALID_ENV,
      NODE_ENV: 'production',
      ...WHATSAPP_ENV,
      SENTRY_DSN: 'https://x@sentry.io/1',
      SITE_URL: 'https://shop.example',
    };
    expect(loadConfig(production).nodeEnv).toBe('production');
  });

  it('requires SENTRY_DSN in production', () => {
    const production = {
      ...VALID_ENV,
      NODE_ENV: 'production',
      ...WHATSAPP_ENV,
      SITE_URL: 'https://shop.example',
    };
    expect(() => loadConfig(production)).toThrow(/SENTRY_DSN/);
  });
});

describe('loadConfig auth settings', () => {
  it('defaults lockout to 5 failures for 15 minutes', () => {
    expect(loadConfig(VALID_ENV).auth).toMatchObject({ lockoutThreshold: 5, lockoutMinutes: 15 });
  });

  it('marks the cookie Secure only for https site URLs', () => {
    expect(loadConfig(VALID_ENV).auth.cookie.secure).toBe(false);
    const secure = loadConfig({ ...VALID_ENV, SITE_URL: 'https://shop.example' });
    expect(secure.auth.cookie.secure).toBe(true);
  });

  it('names an invalid auth variable', () => {
    expect(() => loadConfig({ ...VALID_ENV, LOGIN_LOCKOUT_THRESHOLD: '0' })).toThrow(
      /LOGIN_LOCKOUT_THRESHOLD must be a positive integer/,
    );
  });

  it('requires an https SITE_URL in production', () => {
    const production = {
      ...VALID_ENV,
      NODE_ENV: 'production',
      ...WHATSAPP_ENV,
      SENTRY_DSN: 'https://x@sentry.io/1',
    };
    expect(() => loadConfig(production)).toThrow(/SITE_URL must be https/);
  });

  it('defaults the login rate limit and honours overrides', () => {
    expect(loadConfig(VALID_ENV).auth.loginRateLimit).toEqual({
      maxAttempts: 10,
      windowSeconds: 600,
    });
    const overridden = loadConfig({
      ...VALID_ENV,
      LOGIN_RATE_LIMIT_ATTEMPTS: '3',
      LOGIN_RATE_LIMIT_WINDOW_SECONDS: '60',
    });
    expect(overridden.auth.loginRateLimit).toEqual({ maxAttempts: 3, windowSeconds: 60 });
  });

  it('defaults the one-time code settings and honours overrides', () => {
    expect(loadConfig(VALID_ENV).auth).toMatchObject({
      codeExpiryMinutes: 10,
      codeMaxAttempts: 5,
      codeResendCooldownSeconds: 30,
      pendingLoginMinutes: 10,
    });
    const overridden = loadConfig({ ...VALID_ENV, AUTH_CODE_MAX_ATTEMPTS: '3' });
    expect(overridden.auth.codeMaxAttempts).toBe(3);
    expect(() => loadConfig({ ...VALID_ENV, AUTH_CODE_RESEND_SECONDS: '0' })).toThrow(
      /AUTH_CODE_RESEND_SECONDS must be a positive integer/,
    );
  });
});
