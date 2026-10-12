export type NodeEnvironment = 'development' | 'test' | 'production';
export type NotificationAdapterName = 'stub' | 'whatsapp' | 'sms' | 'email';
export type LogLevel = 'fatal' | 'error' | 'warn' | 'info' | 'debug' | 'trace' | 'silent';

export interface ObjectStorageConfig {
  endpoint: string;
  region: string;
  bucket: string;
  accessKey: string;
  secretKey: string;
}

export interface AppConfig {
  nodeEnv: NodeEnvironment;
  port: number;
  logLevel: LogLevel;
  databaseUrl: string;
  siteUrl: string;
  notificationAdapter: NotificationAdapterName;
  storage: ObjectStorageConfig;
  sentryDsn?: string;
}

export type RawEnvironment = Readonly<Record<string, string | undefined>>;
