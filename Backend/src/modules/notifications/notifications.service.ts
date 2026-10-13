import { Injectable, Logger } from '@nestjs/common';
import { AppConfigService } from '../../shared/config/index.js';
import { generateUuidV7 } from '../../shared/ids/index.js';
import { totalAttempts } from './domain/channel-plan.js';
import {
  assertValidTemplateAndParams,
  normaliseRecipient,
  selectEligibleChannels,
} from './domain/notification-validation.js';
import type {
  NotificationJob,
  NotificationParams,
  NotificationRecipient,
  SendResult,
} from './domain/notification.models.js';
import { buildWaMeLink } from './domain/wa-me-link.js';
import { QueueService } from './queue/queue.service.js';

const RETRY_DELAY_MAX_SECONDS = 300;
const JOB_EXPIRY_MARGIN_SECONDS = 30;

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);

  constructor(
    private readonly config: AppConfigService,
    private readonly queue: QueueService,
  ) {}

  async send(
    templateKey: string,
    recipient: NotificationRecipient,
    params: NotificationParams,
  ): Promise<SendResult> {
    const job = this.buildJob(templateKey, recipient, params);
    return { notificationId: job.notificationId, queued: await this.enqueueWithoutThrowing(job) };
  }

  isQueueReachable(): Promise<boolean> {
    return this.queue.isReachable();
  }

  buildWaMeLink(phone: string, text?: string): string {
    return buildWaMeLink(phone, text);
  }

  private buildJob(
    templateKey: string,
    recipient: NotificationRecipient,
    params: NotificationParams,
  ): NotificationJob {
    assertValidTemplateAndParams(templateKey, params);
    const normalised = normaliseRecipient(recipient);
    const channels = selectEligibleChannels(this.config.values.notifications.channels, normalised);
    return {
      notificationId: generateUuidV7(),
      templateKey,
      recipient: normalised,
      params,
      channels,
    };
  }

  private async enqueueWithoutThrowing(job: NotificationJob): Promise<boolean> {
    const { attemptsPerChannel, retryDelaySeconds, sendTimeoutMs } =
      this.config.values.notifications;
    try {
      const jobId = await this.queue.enqueueNotification(job, {
        id: job.notificationId,
        retryLimit: totalAttempts(job.channels.length, attemptsPerChannel) - 1,
        retryDelay: retryDelaySeconds,
        retryBackoff: true,
        retryDelayMax: Math.max(RETRY_DELAY_MAX_SECONDS, retryDelaySeconds),
        expireInSeconds: Math.ceil(sendTimeoutMs / 1000) + JOB_EXPIRY_MARGIN_SECONDS,
      });
      return jobId !== null;
    } catch (error) {
      this.logger.error(
        `Notification ${job.notificationId} could not be enqueued: ${error instanceof Error ? error.name : 'error'}`,
      );
      return false;
    }
  }
}
