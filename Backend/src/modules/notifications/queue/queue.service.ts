import { Injectable, Logger } from '@nestjs/common';
import type { OnApplicationShutdown, OnModuleInit } from '@nestjs/common';
import { PgBoss } from 'pg-boss';
import type { SendOptions } from 'pg-boss';
import { withTimeout } from '../../../shared/async/index.js';
import { AppConfigService } from '../../../shared/config/index.js';
import { NotificationDeliveryHandler } from '../notification-delivery.handler.js';
import type { NotificationJob } from '../domain/notification.models.js';

export const NOTIFICATION_SEND_QUEUE = 'notification.send';
export const QUEUE_SCHEMA = 'pgboss';
export const QUEUE_PING_TIMEOUT_MS = 2000;
const CONNECTION_TIMEOUT_MS = 5000;
const JOB_RETENTION_SECONDS = 24 * 60 * 60;
const COMPLETED_JOB_RETENTION_SECONDS = 60 * 60;
const SHUTDOWN_TIMEOUT_MS = 10_000;

@Injectable()
export class QueueService implements OnModuleInit, OnApplicationShutdown {
  private readonly logger = new Logger(QueueService.name);
  private readonly boss: PgBoss;
  private starting?: Promise<void>;

  constructor(
    private readonly config: AppConfigService,
    private readonly handler: NotificationDeliveryHandler,
  ) {
    this.boss = new PgBoss({
      connectionString: config.values.databaseUrl,
      schema: QUEUE_SCHEMA,
      connectionTimeoutMillis: CONNECTION_TIMEOUT_MS,
    });
    this.boss.on('error', (error) => this.logger.error(`Queue error: ${error.name}`));
  }

  async onModuleInit(): Promise<void> {
    await this.ensureStarted().catch(() => undefined);
  }

  async onApplicationShutdown(): Promise<void> {
    if (this.starting) {
      await this.boss.stop({ graceful: true, timeout: SHUTDOWN_TIMEOUT_MS }).catch(() => undefined);
    }
  }

  async isReachable(): Promise<boolean> {
    try {
      await withTimeout(this.ping(), QUEUE_PING_TIMEOUT_MS);
      return true;
    } catch {
      return false;
    }
  }

  async enqueueNotification(job: NotificationJob, options: SendOptions): Promise<string | null> {
    await this.ensureStarted();
    return this.boss.send(NOTIFICATION_SEND_QUEUE, job, options);
  }

  private async ping(): Promise<void> {
    await this.ensureStarted();
    await this.boss.getDb().executeSql('SELECT 1');
  }

  private ensureStarted(): Promise<void> {
    this.starting ??= this.start().catch(async (error: unknown) => {
      await this.boss.stop({ graceful: false }).catch(() => undefined);
      this.starting = undefined;
      this.logger.error(`Queue failed to start: ${error instanceof Error ? error.name : 'error'}`);
      throw error;
    });
    return this.starting;
  }

  private async start(): Promise<void> {
    await this.boss.start();
    await this.boss.createQueue(NOTIFICATION_SEND_QUEUE, {
      retentionSeconds: JOB_RETENTION_SECONDS,
      deleteAfterSeconds: COMPLETED_JOB_RETENTION_SECONDS,
    });
    if (this.config.values.notifications.workerEnabled) {
      await this.boss.work<NotificationJob>(NOTIFICATION_SEND_QUEUE, (jobs) =>
        this.handler.handle(jobs),
      );
    }
  }
}
