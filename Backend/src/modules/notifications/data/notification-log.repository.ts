import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../shared/database/index.js';
import { generateUuidV7 } from '../../../shared/ids/index.js';

export interface AttemptClaim {
  notificationId: string;
  attempt: number;
  templateKey: string;
  channel: string;
  recipientRef: string;
}

@Injectable()
export class NotificationLogRepository {
  constructor(private readonly prisma: PrismaService) {}

  async hasSent(notificationId: string): Promise<boolean> {
    const sent = await this.prisma.notificationLog.findFirst({
      where: { notificationId, status: 'sent' },
      select: { id: true },
    });
    return sent !== null;
  }

  async claimAttempt(claim: AttemptClaim): Promise<boolean> {
    const { count } = await this.prisma.notificationLog.createMany({
      data: [{ id: generateUuidV7(), ...claim, status: 'queued' }],
      skipDuplicates: true,
    });
    return count === 1;
  }

  async failInterruptedAttempts(notificationId: string, beforeAttempt: number): Promise<void> {
    await this.prisma.notificationLog.updateMany({
      where: { notificationId, status: 'queued', attempt: { lt: beforeAttempt } },
      data: { status: 'failed', errorSummary: 'attempt interrupted before completing' },
    });
  }

  async markSent(notificationId: string, attempt: number): Promise<void> {
    await this.prisma.notificationLog.update({
      where: { notificationId_attempt: { notificationId, attempt } },
      data: { status: 'sent' },
    });
  }

  async markFailed(notificationId: string, attempt: number, errorSummary: string): Promise<void> {
    await this.prisma.notificationLog.update({
      where: { notificationId_attempt: { notificationId, attempt } },
      data: { status: 'failed', errorSummary },
    });
  }
}
