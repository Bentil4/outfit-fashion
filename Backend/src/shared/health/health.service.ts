import { HttpStatus, Injectable } from '@nestjs/common';
import { PrismaService } from '../database/index.js';
import { AppException } from '../errors/index.js';
import type { HealthDto } from './health.dto.js';

@Injectable()
export class HealthService {
  constructor(private readonly prisma: PrismaService) {}

  async check(): Promise<HealthDto> {
    await this.assertDatabaseReachable();
    return { status: 'ok', database: 'reachable', queue: 'not configured' };
  }

  private async assertDatabaseReachable(): Promise<void> {
    try {
      await this.prisma.$queryRaw`SELECT 1`;
    } catch {
      throw new AppException({
        status: HttpStatus.SERVICE_UNAVAILABLE,
        code: 'database_unreachable',
        message: 'The database is not reachable.',
      });
    }
  }
}
