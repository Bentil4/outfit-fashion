import type { INestApplication } from '@nestjs/common';
import { afterAll, beforeAll, describe, expect, it } from '@jest/globals';
import { StubOutbox } from '../../src/modules/notifications/adapters/stub-outbox.js';
import { NotificationsService } from '../../src/modules/notifications/index.js';
import { PrismaService } from '../../src/shared/database/index.js';
import { createTestApp } from '../support/create-test-app.js';
import { RecordingHttpClient } from '../support/notification-fakes.js';

const PHONE = '024 123 4567';
const CODE = '482913';
const WAIT_MS = 45_000;

async function waitFor<T>(read: () => Promise<T | undefined>): Promise<T> {
  const deadline = Date.now() + WAIT_MS;
  while (Date.now() < deadline) {
    const value = await read();
    if (value !== undefined) {
      return value;
    }
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error('timed out waiting for the notification worker');
}

describe('notification delivery with the stub adapter (real PostgreSQL, real pg-boss)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    app = await createTestApp({ environment: { NOTIFICATION_WORKER_ENABLED: 'true' } });
  });

  afterAll(async () => {
    await app.close();
  });

  it('delivers a sign-in code to the stub outbox and logs one masked sent row', async () => {
    const result = await app
      .get(NotificationsService)
      .send('auth.login-code', { phone: PHONE }, { code: CODE });
    expect(result.queued).toBe(true);
    const outbox = app.get(StubOutbox);
    await waitFor(async () => (outbox.list().length > 0 ? true : undefined));
    expect(outbox.list()[0]).toMatchObject({
      recipient: { phone: '+233241234567' },
      params: { code: CODE },
    });
    const rows = await waitFor(async () => {
      const found = await app.get(PrismaService).notificationLog.findMany({
        where: { notificationId: result.notificationId },
      });
      return found.some((row) => row.status === 'sent') ? found : undefined;
    });
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ channel: 'stub', recipientRef: '+233******567', attempt: 1 });
  });

  it('never stores the code or the full recipient in notification_logs', async () => {
    const stored = await app.get(PrismaService).notificationLog.findMany();
    const text = JSON.stringify(stored);
    expect(text).not.toContain(CODE);
    expect(text).not.toContain('233241234567');
  });
});

describe('notification fallback (real PostgreSQL, real pg-boss, fake provider HTTP)', () => {
  let app: INestApplication;
  const http = new RecordingHttpClient();

  beforeAll(async () => {
    const failWhatsAppOnly = {
      requests: http.requests,
      postJson: (request: { url: string }) =>
        request.url.includes('graph.example')
          ? Promise.resolve({ status: 500, body: undefined })
          : Promise.resolve({ status: 200, body: { status: 'success' } }),
    };
    app = await createTestApp({
      httpClient: failWhatsAppOnly as unknown as RecordingHttpClient,
      environment: {
        NOTIFICATION_WORKER_ENABLED: 'true',
        NOTIFICATION_ADAPTER: 'whatsapp,sms',
        NOTIFICATION_ATTEMPTS_PER_CHANNEL: '1',
        NOTIFICATION_RETRY_DELAY_SECONDS: '1',
        WHATSAPP_API_BASE_URL: 'https://graph.example/v1',
        WHATSAPP_ACCESS_TOKEN: 'token',
        WHATSAPP_PHONE_NUMBER_ID: '555',
        WHATSAPP_TEMPLATE_LOGIN_CODE: 'login_code',
        WHATSAPP_TEMPLATE_RESET_CODE: 'reset_code',
        SMS_API_URL: 'https://sms.example/send',
        SMS_API_KEY: 'key',
        SMS_SENDER_ID: 'Outfits',
      },
    });
  });

  afterAll(async () => {
    await app.close();
  });

  it('falls back to sms after whatsapp fails and writes one row per attempt', async () => {
    const { notificationId } = await app
      .get(NotificationsService)
      .send('auth.reset-code', { phone: PHONE }, { code: CODE });
    const rows = await waitFor(async () => {
      const found = await app.get(PrismaService).notificationLog.findMany({
        where: { notificationId },
        orderBy: { attempt: 'asc' },
      });
      return found.some((row) => row.status === 'sent') ? found : undefined;
    });
    expect(rows.map((row) => [row.attempt, row.channel, row.status])).toEqual([
      [1, 'whatsapp', 'failed'],
      [2, 'sms', 'sent'],
    ]);
    expect(rows[0].errorSummary).toBe('whatsapp responded with HTTP 500');
    expect(JSON.stringify(rows)).not.toContain(CODE);
  });
});
