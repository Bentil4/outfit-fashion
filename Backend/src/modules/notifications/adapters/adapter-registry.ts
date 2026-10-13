import nodemailer from 'nodemailer';
import type { AppConfig } from '../../../shared/config/index.js';
import type { ChannelAdapter, ChannelName } from '../domain/notification.models.js';
import { EmailAdapter } from './email.adapter.js';
import type { MailTransport } from './email.adapter.js';
import type { HttpClient } from './http-client.js';
import { SmsAdapter } from './sms.adapter.js';
import type { StubOutbox } from './stub-outbox.js';
import { StubAdapter } from './stub.adapter.js';
import { WhatsAppAdapter } from './whatsapp.adapter.js';

export type AdapterRegistry = ReadonlyMap<ChannelName, ChannelAdapter>;

export const ADAPTER_REGISTRY = Symbol('ADAPTER_REGISTRY');

export interface AdapterDependencies {
  http: HttpClient;
  outbox: StubOutbox;
}

export function createAdapterRegistry(
  { notifications }: Pick<AppConfig, 'notifications'>,
  { http, outbox }: AdapterDependencies,
): AdapterRegistry {
  const { whatsapp, sms, email, sendTimeoutMs } = notifications;
  const adapters: ChannelAdapter[] = [];
  if (notifications.channels.includes('stub')) {
    adapters.push(new StubAdapter(outbox));
  }
  if (whatsapp) {
    adapters.push(new WhatsAppAdapter(whatsapp, http, sendTimeoutMs));
  }
  if (sms) {
    adapters.push(new SmsAdapter(sms, http, sendTimeoutMs));
  }
  if (email) {
    adapters.push(new EmailAdapter(email, createSmtpTransport(email, sendTimeoutMs)));
  }
  return new Map(adapters.map((adapter) => [adapter.channel, adapter]));
}

function createSmtpTransport(
  email: NonNullable<AppConfig['notifications']['email']>,
  timeoutMs: number,
): MailTransport {
  return nodemailer.createTransport({
    host: email.host,
    port: email.port,
    secure: email.secure,
    auth: email.user ? { user: email.user, pass: email.password } : undefined,
    connectionTimeout: timeoutMs,
    socketTimeout: timeoutMs,
  });
}
