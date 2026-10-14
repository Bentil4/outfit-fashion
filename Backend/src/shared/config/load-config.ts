import type { AppConfig, RawEnvironment } from './app-config.js';
import {
  EnvironmentProblems,
  readChoice,
  readOptionalText,
  readPort,
  readPositiveInteger,
  readText,
  readUrl,
} from './env-readers.js';
import type { ReaderContext } from './env-readers.js';
import { readNotifications } from './notifications-config.js';

const NODE_ENVIRONMENTS = ['development', 'test', 'production'] as const;
const COOKIE_SAME_SITE_VALUES = ['lax', 'strict'] as const;
const LOG_LEVELS = ['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent'] as const;

export class ConfigurationError extends Error {}

export function loadConfig(env: RawEnvironment): AppConfig {
  const context: ReaderContext = { env, problems: new EnvironmentProblems() };
  const config = readConfig(context);
  enforceProductionRules(config, context);
  if (!context.problems.isEmpty) {
    throw new ConfigurationError(context.problems.toMessage());
  }
  return config;
}

function readConfig(context: ReaderContext): AppConfig {
  const siteUrl = readUrl(context, 'SITE_URL', ['http:', 'https:']);
  return {
    nodeEnv: readChoice(context, {
      name: 'NODE_ENV',
      choices: NODE_ENVIRONMENTS,
      fallback: 'development',
    }),
    port: readPort(context, 'PORT', '3000'),
    logLevel: readChoice(context, { name: 'LOG_LEVEL', choices: LOG_LEVELS, fallback: 'info' }),
    databaseUrl: readUrl(context, 'DATABASE_URL', ['postgresql:', 'postgres:']),
    siteUrl,
    notifications: readNotifications(context),
    storage: readStorage(context),
    auth: readAuth(context, siteUrl),
    sentryDsn: readOptionalText(context, 'SENTRY_DSN'),
  };
}

function readAuth(context: ReaderContext, siteUrl: string): AppConfig['auth'] {
  return {
    lockoutThreshold: readPositiveInteger(context, 'LOGIN_LOCKOUT_THRESHOLD', '5'),
    lockoutMinutes: readPositiveInteger(context, 'LOGIN_LOCKOUT_MINUTES', '15'),
    loginRateLimit: {
      maxAttempts: readPositiveInteger(context, 'LOGIN_RATE_LIMIT_ATTEMPTS', '10'),
      windowSeconds: readPositiveInteger(context, 'LOGIN_RATE_LIMIT_WINDOW_SECONDS', '600'),
    },
    resetRequestRateLimit: {
      maxAttempts: readPositiveInteger(context, 'RESET_REQUEST_RATE_LIMIT_ATTEMPTS', '5'),
      windowSeconds: readPositiveInteger(context, 'RESET_REQUEST_RATE_LIMIT_WINDOW_SECONDS', '600'),
    },
    sessionLifetimeMinutes: readPositiveInteger(context, 'SESSION_LIFETIME_MINUTES', '720'),
    passwordMinLength: readPositiveInteger(context, 'PASSWORD_MIN_LENGTH', '12'),
    codeExpiryMinutes: readPositiveInteger(context, 'AUTH_CODE_EXPIRY_MINUTES', '10'),
    codeMaxAttempts: readPositiveInteger(context, 'AUTH_CODE_MAX_ATTEMPTS', '5'),
    codeResendCooldownSeconds: readPositiveInteger(context, 'AUTH_CODE_RESEND_SECONDS', '30'),
    pendingLoginMinutes: readPositiveInteger(context, 'PENDING_LOGIN_MINUTES', '10'),
    cookie: {
      secure: siteUrl.startsWith('https:'),
      sameSite: readChoice(context, {
        name: 'COOKIE_SAME_SITE',
        choices: COOKIE_SAME_SITE_VALUES,
        fallback: 'lax',
      }),
    },
  };
}

function readStorage(context: ReaderContext): AppConfig['storage'] {
  return {
    endpoint: readUrl(context, 'S3_ENDPOINT', ['http:', 'https:']),
    region: readText(context, 'S3_REGION', 'us-east-1'),
    bucket: readText(context, 'S3_BUCKET'),
    accessKey: readText(context, 'S3_ACCESS_KEY'),
    secretKey: readText(context, 'S3_SECRET_KEY'),
  };
}

function enforceProductionRules(config: AppConfig, context: ReaderContext): void {
  if (config.nodeEnv !== 'production') {
    return;
  }
  if (config.notifications.channels.includes('stub')) {
    context.problems.add('NOTIFICATION_ADAPTER', 'must not be "stub" when NODE_ENV=production');
  }
  if (!config.siteUrl.startsWith('https:')) {
    context.problems.add('SITE_URL', 'must be https when NODE_ENV=production');
  }
  if (!config.sentryDsn) {
    context.problems.add('SENTRY_DSN', 'is required when NODE_ENV=production');
  }
}
