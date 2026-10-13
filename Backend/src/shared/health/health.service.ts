import { HttpStatus, Injectable, Logger } from '@nestjs/common';
import { withTimeout } from '../async/index.js';
import { NotificationsService } from '../../modules/notifications/index.js';
import { PrismaService } from '../database/index.js';
import { AppException } from '../errors/index.js';
import type { HealthDto } from './health.dto.js';

export const HEALTH_CHECK_TIMEOUT_MS = 2000;

@Injectable()
export class HealthService {
  private readonly logger = new Logger(HealthService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly notifications: NotificationsService,
  ) {}

  async check(): Promise<HealthDto> {
    await this.assertDatabaseReachable();
    await this.assertQueueReachable();
    return { status: 'ok', database: 'reachable', queue: 'reachable' };
  }

  private async assertQueueReachable(): Promise<void> {
    if (!(await this.notifications.isQueueReachable())) {
      throw new AppException({
        status: HttpStatus.SERVICE_UNAVAILABLE,
        code: 'queue_unreachable',
        message: 'The job queue is not reachable.',
      });
    }
  }

  private async assertDatabaseReachable(): Promise<void> {
    try {
      await this.pingWithTimeout();
    } catch (error) {
      this.logger.warn(
        `Database health check failed: ${error instanceof Error ? error.name : 'unknown error'}`,
      );
      throw new AppException({
        status: HttpStatus.SERVICE_UNAVAILABLE,
        code: 'database_unreachable',
        message: 'The database is not reachable.',
      });
    }
  }

  private async pingWithTimeout(): Promise<void> {
    await withTimeout(this.prisma.$queryRaw`SELECT 1`, HEALTH_CHECK_TIMEOUT_MS);
  }
}
