import type { ChannelName, NotificationJob, NotificationRecipient } from './notification.models.js';

export interface AttemptPlan {
  attempt: number;
  channel: ChannelName;
}

export function totalAttempts(channelCount: number, attemptsPerChannel: number): number {
  return channelCount * attemptsPerChannel;
}

export function planAttempt(
  job: Pick<NotificationJob, 'channels'>,
  retryCount: number,
  attemptsPerChannel: number,
): AttemptPlan | undefined {
  const channel = job.channels[Math.floor(retryCount / attemptsPerChannel)];
  return channel ? { attempt: retryCount + 1, channel } : undefined;
}

export function contactFor(channel: ChannelName, recipient: NotificationRecipient): string {
  const contact = channel === 'email' ? recipient.email : (recipient.phone ?? recipient.email);
  return contact ?? '';
}
