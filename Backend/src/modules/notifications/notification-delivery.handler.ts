import { Inject, Injectable, Logger } from '@nestjs/common';
import type { Job } from 'pg-boss';
import { AppConfigService } from '../../shared/config/index.js';
import { maskRecipient } from '../../shared/redaction/index.js';
import { ADAPTER_REGISTRY } from './adapters/adapter-registry.js';
import type { AdapterRegistry } from './adapters/adapter-registry.js';
import { ChannelDeliveryError, summariseDeliveryError } from './adapters/channel-delivery.error.js';
import { NotificationLogRepository } from './data/notification-log.repository.js';
import { contactFor, planAttempt } from './domain/channel-plan.js';
import type { AttemptPlan } from './domain/channel-plan.js';
import { findTemplate } from './domain/notification-templates.js';
import type { NotificationJob, OutboundMessage } from './domain/notification.models.js';

@Injectable()
export class NotificationDeliveryHandler {
  private readonly logger = new Logger(NotificationDeliveryHandler.name);

  constructor(
    private readonly config: AppConfigService,
    private readonly logs: NotificationLogRepository,
    @Inject(ADAPTER_REGISTRY) private readonly adapters: AdapterRegistry,
  ) {}

  async handle(jobs: Job<NotificationJob>[]): Promise<void> {
    for (const job of jobs) {
      await this.deliver(job.data, job.retryCount);
    }
  }

  private async deliver(job: NotificationJob, retryCount: number): Promise<void> {
    const plan = planAttempt(job, retryCount, this.config.values.notifications.attemptsPerChannel);
    if (!plan || (await this.logs.hasSent(job.notificationId))) {
      return;
    }
    await this.logs.failInterruptedAttempts(job.notificationId, plan.attempt);
    if (await this.claim(job, plan)) {
      await this.attemptSend(job, plan);
    }
  }

  private claim(job: NotificationJob, { attempt, channel }: AttemptPlan): Promise<boolean> {
    return this.logs.claimAttempt({
      notificationId: job.notificationId,
      attempt,
      templateKey: job.templateKey,
      channel,
      recipientRef: maskRecipient(contactFor(channel, job.recipient)),
    });
  }

  private async attemptSend(job: NotificationJob, plan: AttemptPlan): Promise<void> {
    const adapter = this.adapters.get(plan.channel);
    try {
      if (!adapter) {
        throw new ChannelDeliveryError('channel is not configured');
      }
      await adapter.send(buildMessage(job));
    } catch (error) {
      await this.failAttempt(job, plan, summariseDeliveryError(error));
    }
    await this.logs.markSent(job.notificationId, plan.attempt);
  }

  private async failAttempt(job: NotificationJob, plan: AttemptPlan, summary: string) {
    await this.logs.markFailed(job.notificationId, plan.attempt, summary);
    this.logger.warn(
      `Notification ${job.notificationId} attempt ${plan.attempt} on ${plan.channel} failed: ${summary}`,
    );
    if (this.isLastAttempt(job, plan)) {
      this.logger.error(`Notification ${job.notificationId} failed on every channel`);
    }
    throw new Error(summary);
  }

  private isLastAttempt(job: NotificationJob, plan: AttemptPlan): boolean {
    const { attemptsPerChannel } = this.config.values.notifications;
    return planAttempt(job, plan.attempt, attemptsPerChannel) === undefined;
  }
}

function buildMessage(job: NotificationJob): OutboundMessage {
  const template = findTemplate(job.templateKey);
  if (!template) {
    throw new ChannelDeliveryError('template not found');
  }
  return {
    templateKey: job.templateKey,
    recipient: job.recipient,
    params: job.params,
    text: template.render(job.params),
    subject: template.subject,
  };
}
