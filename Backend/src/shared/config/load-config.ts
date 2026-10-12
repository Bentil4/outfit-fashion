import type { AppConfig, RawEnvironment } from './app-config.js';
import {
  EnvironmentProblems,
  readChoice,
  readOptionalText,
  readPort,
  readText,
  readUrl,
} from './env-readers.js';
import type { ReaderContext } from './env-readers.js';

const NODE_ENVIRONMENTS = ['development', 'test', 'production'] as const;
const NOTIFICATION_ADAPTERS = ['stub', 'whatsapp', 'sms', 'email'] as const;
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
  return {
    nodeEnv: readChoice(context, {
      name: 'NODE_ENV',
      choices: NODE_ENVIRONMENTS,
      fallback: 'development',
    }),
    port: readPort(context, 'PORT', '3000'),
    logLevel: readChoice(context, { name: 'LOG_LEVEL', choices: LOG_LEVELS, fallback: 'info' }),
    databaseUrl: readUrl(context, 'DATABASE_URL', ['postgresql:', 'postgres:']),
    siteUrl: readUrl(context, 'SITE_URL', ['http:', 'https:']),
    notificationAdapter: readChoice(context, {
      name: 'NOTIFICATION_ADAPTER',
      choices: NOTIFICATION_ADAPTERS,
    }),
    storage: readStorage(context),
    sentryDsn: readOptionalText(context, 'SENTRY_DSN'),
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
  if (config.notificationAdapter === 'stub') {
    context.problems.add('NOTIFICATION_ADAPTER', 'must not be "stub" when NODE_ENV=production');
  }
  if (!config.sentryDsn) {
    context.problems.add('SENTRY_DSN', 'is required when NODE_ENV=production');
  }
}
