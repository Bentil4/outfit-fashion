import { Injectable } from '@nestjs/common';
import type { NotificationParams, NotificationRecipient } from '../domain/notification.models.js';

export interface OutboxEntry {
  templateKey: string;
  recipient: NotificationRecipient;
  params: NotificationParams;
  text: string;
}

const MAX_OUTBOX_ENTRIES = 100;

@Injectable()
export class StubOutbox {
  private entries: OutboxEntry[] = [];

  add(entry: OutboxEntry): void {
    this.entries = [...this.entries, entry].slice(-MAX_OUTBOX_ENTRIES);
  }

  list(): readonly OutboxEntry[] {
    return this.entries;
  }

  clear(): void {
    this.entries = [];
  }
}
