import { HttpStatus, Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../database/index.js';
import { AppException } from '../errors/index.js';
import type { HealthDto } from './health.dto.js';

export const HEALTH_CHECK_TIMEOUT_MS = 2000;

@Injectable()
export class HealthService {
  private readonly logger = new Logger(HealthService.name);

  constructor(private readonly prisma: PrismaService) {}

  async check(): Promise<HealthDto> {
    await this.assertDatabaseReachable();
    return { status: 'ok', database: 'reachable', queue: 'not configured' };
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
    let timer: NodeJS.Timeout | undefined;
    const timeout = new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(new Error('timed out')), HEALTH_CHECK_TIMEOUT_MS);
    });
    try {
      await Promise.race([this.prisma.$queryRaw`SELECT 1`, timeout]);
    } finally {
      clearTimeout(timer);
    }
  }
}
