import type {
  EmailConfig,
  NotificationAdapterName,
  NotificationsConfig,
  SmsConfig,
  WhatsAppConfig,
} from './app-config.js';
import {
  readBoolean,
  readChoiceList,
  readHttpsUrl,
  readOptionalText,
  readPositiveInteger,
  readPort,
  readText,
} from './env-readers.js';
import type { ReaderContext } from './env-readers.js';

const NOTIFICATION_ADAPTERS = ['stub', 'whatsapp', 'sms', 'email'] as const;

export function readNotifications(context: ReaderContext): NotificationsConfig {
  const channels = readChoiceList<NotificationAdapterName>(context, {
    name: 'NOTIFICATION_ADAPTER',
    choices: NOTIFICATION_ADAPTERS,
    fallback: '',
  });
  if (channels.length === 0) {
    context.problems.add('NOTIFICATION_ADAPTER', 'must list at least one channel');
  }
  return {
    channels,
    workerEnabled: readBoolean(context, 'NOTIFICATION_WORKER_ENABLED', true),
    attemptsPerChannel: readPositiveInteger(context, 'NOTIFICATION_ATTEMPTS_PER_CHANNEL', '2'),
    retryDelaySeconds: readPositiveInteger(context, 'NOTIFICATION_RETRY_DELAY_SECONDS', '5'),
    sendTimeoutMs: readPositiveInteger(context, 'NOTIFICATION_SEND_TIMEOUT_MS', '10000'),
    whatsapp: channels.includes('whatsapp') ? readWhatsApp(context) : undefined,
    sms: channels.includes('sms') ? readSms(context) : undefined,
    email: channels.includes('email') ? readEmail(context) : undefined,
  };
}

function readWhatsApp(context: ReaderContext): WhatsAppConfig {
  return {
    apiBaseUrl: readHttpsUrl(context, {
      name: 'WHATSAPP_API_BASE_URL',
      fallback: 'https://graph.facebook.com/v21.0',
    }),
    accessToken: readText(context, 'WHATSAPP_ACCESS_TOKEN'),
    phoneNumberId: readText(context, 'WHATSAPP_PHONE_NUMBER_ID'),
    templateLanguage: readText(context, 'WHATSAPP_TEMPLATE_LANGUAGE', 'en'),
    templateNames: {
      loginCode: readText(context, 'WHATSAPP_TEMPLATE_LOGIN_CODE'),
      resetCode: readText(context, 'WHATSAPP_TEMPLATE_RESET_CODE'),
    },
  };
}

function readSms(context: ReaderContext): SmsConfig {
  return {
    apiUrl: readHttpsUrl(context, {
      name: 'SMS_API_URL',
      fallback: 'https://sms.arkesel.com/api/v2/sms/send',
    }),
    apiKey: readText(context, 'SMS_API_KEY'),
    senderId: readText(context, 'SMS_SENDER_ID'),
  };
}

function readEmail(context: ReaderContext): EmailConfig {
  const user = readOptionalText(context, 'SMTP_USER');
  const password = readOptionalText(context, 'SMTP_PASSWORD');
  if (Boolean(user) !== Boolean(password)) {
    context.problems.add('SMTP_USER', 'and SMTP_PASSWORD must be set together');
  }
  return {
    host: readText(context, 'SMTP_HOST'),
    port: readPort(context, 'SMTP_PORT', '587'),
    secure: readBoolean(context, 'SMTP_SECURE', false),
    user,
    password,
    from: readText(context, 'EMAIL_FROM'),
  };
}
