import { loadConfig } from './load-config.js';

const BASE_ENV = {
  DATABASE_URL: 'postgresql://u:p@localhost:5433/db',
  SITE_URL: 'http://localhost:4200',
  S3_ENDPOINT: 'http://localhost:9000',
  S3_BUCKET: 'bucket',
  S3_ACCESS_KEY: 'key',
  S3_SECRET_KEY: 'secret',
};

const WHATSAPP_CREDENTIALS = {
  WHATSAPP_ACCESS_TOKEN: 'token',
  WHATSAPP_PHONE_NUMBER_ID: '1234',
  WHATSAPP_TEMPLATE_LOGIN_CODE: 'login_code',
  WHATSAPP_TEMPLATE_RESET_CODE: 'reset_code',
};

const SMS_CREDENTIALS = { SMS_API_KEY: 'key', SMS_SENDER_ID: 'Outfits' };

describe('loadConfig notifications', () => {
  it('keeps the configured channel order and applies defaults', () => {
    const config = loadConfig({
      ...BASE_ENV,
      ...WHATSAPP_CREDENTIALS,
      ...SMS_CREDENTIALS,
      NOTIFICATION_ADAPTER: 'whatsapp, sms',
    });
    expect(config.notifications).toMatchObject({
      channels: ['whatsapp', 'sms'],
      workerEnabled: true,
      attemptsPerChannel: 2,
    });
    expect(config.notifications.whatsapp?.templateNames.loginCode).toBe('login_code');
    expect(config.notifications.email).toBeUndefined();
  });

  it('requires credentials only for enabled channels', () => {
    const env = { ...BASE_ENV, NOTIFICATION_ADAPTER: 'whatsapp,sms' };
    expect(() => loadConfig(env)).toThrow(/WHATSAPP_ACCESS_TOKEN is required/);
    expect(() => loadConfig(env)).toThrow(/SMS_API_KEY is required/);
    expect(() => loadConfig({ ...BASE_ENV, NOTIFICATION_ADAPTER: 'stub' })).not.toThrow();
  });

  it('rejects an unknown channel name', () => {
    expect(() => loadConfig({ ...BASE_ENV, NOTIFICATION_ADAPTER: 'pigeon' })).toThrow(
      /NOTIFICATION_ADAPTER must be a comma-separated list/,
    );
  });

  it('refuses stub anywhere in the channel list in production', () => {
    const production = {
      ...BASE_ENV,
      ...WHATSAPP_CREDENTIALS,
      NODE_ENV: 'production',
      NOTIFICATION_ADAPTER: 'whatsapp,stub',
      SENTRY_DSN: 'https://x@sentry.io/1',
      SITE_URL: 'https://shop.example',
    };
    expect(() => loadConfig(production)).toThrow(/must not be "stub"/);
  });

  it('reads SMTP settings for the email channel', () => {
    const config = loadConfig({
      ...BASE_ENV,
      NOTIFICATION_ADAPTER: 'email',
      SMTP_HOST: 'smtp.example',
      EMAIL_FROM: 'shop@example.com',
    });
    expect(config.notifications.email).toMatchObject({ host: 'smtp.example', port: 587 });
  });

  it('rejects a channel list with only separators', () => {
    expect(() => loadConfig({ ...BASE_ENV, NOTIFICATION_ADAPTER: ',' })).toThrow(
      /must list at least one channel/,
    );
  });

  it('requires SMTP_USER and SMTP_PASSWORD together', () => {
    const email = {
      ...BASE_ENV,
      NOTIFICATION_ADAPTER: 'email',
      SMTP_HOST: 'smtp.example',
      EMAIL_FROM: 'shop@example.com',
    };
    expect(() => loadConfig({ ...email, SMTP_USER: 'u' })).toThrow(/set together/);
    expect(() => loadConfig({ ...email, SMTP_PASSWORD: 'p' })).toThrow(/set together/);
    expect(() => loadConfig({ ...email, SMTP_USER: 'u', SMTP_PASSWORD: 'p' })).not.toThrow();
  });

  it('rejects an invalid boolean, a non-https provider URL and a bad SMTP port', () => {
    const stub = { ...BASE_ENV, NOTIFICATION_ADAPTER: 'stub' };
    expect(() => loadConfig({ ...stub, NOTIFICATION_WORKER_ENABLED: 'maybe' })).toThrow(
      /NOTIFICATION_WORKER_ENABLED must be true or false/,
    );
    const whatsapp = { ...BASE_ENV, ...WHATSAPP_CREDENTIALS, NOTIFICATION_ADAPTER: 'whatsapp' };
    expect(() =>
      loadConfig({ ...whatsapp, WHATSAPP_API_BASE_URL: 'http://graph.example' }),
    ).toThrow(/WHATSAPP_API_BASE_URL must be a valid URL/);
    const sms = { ...BASE_ENV, ...SMS_CREDENTIALS, NOTIFICATION_ADAPTER: 'sms' };
    expect(() => loadConfig({ ...sms, SMS_API_URL: 'http://sms.example' })).toThrow(
      /SMS_API_URL must be a valid URL/,
    );
    const email = {
      ...BASE_ENV,
      NOTIFICATION_ADAPTER: 'email',
      SMTP_HOST: 'smtp.example',
      EMAIL_FROM: 'shop@example.com',
    };
    expect(() => loadConfig({ ...email, SMTP_PORT: '99999' })).toThrow(/SMTP_PORT must be/);
  });
});
