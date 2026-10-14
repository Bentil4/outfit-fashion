import type { INestApplication } from '@nestjs/common';
import { StubOutbox } from '../../src/modules/notifications/adapters/stub-outbox.js';

const WAIT_MS = 30_000;

export async function readSentCode(app: INestApplication, phone: string): Promise<string> {
  const outbox = app.get(StubOutbox);
  const deadline = Date.now() + WAIT_MS;
  while (Date.now() < deadline) {
    const entry = outbox.list().findLast((item) => item.recipient.phone === phone);
    if (entry) {
      outbox.clear();
      return entry.params.code;
    }
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  throw new Error('no code reached the stub outbox');
}
