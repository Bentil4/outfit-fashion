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

export interface WhatsAppConfig {
  apiBaseUrl: string;
  accessToken: string;
  phoneNumberId: string;
  templateLanguage: string;
  templateNames: { loginCode: string; resetCode: string };
}

export interface SmsConfig {
  apiUrl: string;
  apiKey: string;
  senderId: string;
}

export interface EmailConfig {
  host: string;
  port: number;
  secure: boolean;
  user?: string;
  password?: string;
  from: string;
}

export interface NotificationsConfig {
  channels: NotificationAdapterName[];
  workerEnabled: boolean;
  attemptsPerChannel: number;
  retryDelaySeconds: number;
  sendTimeoutMs: number;
  whatsapp?: WhatsAppConfig;
  sms?: SmsConfig;
  email?: EmailConfig;
}

export type CookieSameSite = 'lax' | 'strict';

export interface AuthConfig {
  lockoutThreshold: number;
  lockoutMinutes: number;
  loginRateLimit: { maxAttempts: number; windowSeconds: number };
  resetRequestRateLimit: { maxAttempts: number; windowSeconds: number };
  sessionLifetimeMinutes: number;
  passwordMinLength: number;
  codeExpiryMinutes: number;
  codeMaxAttempts: number;
  codeResendCooldownSeconds: number;
  pendingLoginMinutes: number;
  cookie: { secure: boolean; sameSite: CookieSameSite };
}

export interface AppConfig {
  nodeEnv: NodeEnvironment;
  port: number;
  logLevel: LogLevel;
  databaseUrl: string;
  siteUrl: string;
  notifications: NotificationsConfig;
  storage: ObjectStorageConfig;
  auth: AuthConfig;
  sentryDsn?: string;
}

export type RawEnvironment = Readonly<Record<string, string | undefined>>;
