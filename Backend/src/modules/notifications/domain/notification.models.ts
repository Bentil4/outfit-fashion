import type { NotificationAdapterName } from '../../../shared/config/index.js';

export type ChannelName = NotificationAdapterName;

export interface NotificationRecipient {
  phone?: string;
  email?: string;
}

export type NotificationParams = Readonly<Record<string, string>>;

export interface NotificationJob {
  notificationId: string;
  templateKey: string;
  recipient: NotificationRecipient;
  params: NotificationParams;
  channels: ChannelName[];
}

export interface SendResult {
  notificationId: string;
  queued: boolean;
}

export interface OutboundMessage {
  templateKey: string;
  recipient: NotificationRecipient;
  params: NotificationParams;
  text: string;
  subject: string;
}

export interface ChannelAdapter {
  readonly channel: ChannelName;
  send(message: OutboundMessage): Promise<void>;
}
