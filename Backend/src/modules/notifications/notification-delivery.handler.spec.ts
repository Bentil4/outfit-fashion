import { jest } from '@jest/globals';
import { Logger } from '@nestjs/common';
import type { Job } from 'pg-boss';
import type { AppConfigService } from '../../shared/config/index.js';
import type { AdapterRegistry } from './adapters/adapter-registry.js';
import { ChannelDeliveryError } from './adapters/channel-delivery.error.js';
import type { NotificationLogRepository } from './data/notification-log.repository.js';
import type { ChannelAdapter, NotificationJob } from './domain/notification.models.js';
import { NotificationDeliveryHandler } from './notification-delivery.handler.js';

interface Row {
  attempt: number;
  channel: string;
  recipientRef: string;
  status: string;
  errorSummary?: string;
}

class InMemoryLogs {
  readonly rows: Row[] = [];

  hasSent(): Promise<boolean> {
    return Promise.resolve(this.rows.some((row) => row.status === 'sent'));
  }

  claimAttempt(claim: {
    attempt: number;
    channel: string;
    recipientRef: string;
  }): Promise<boolean> {
    if (this.rows.some((row) => row.attempt === claim.attempt)) {
      return Promise.resolve(false);
    }
    this.rows.push({ ...claim, status: 'queued' });
    return Promise.resolve(true);
  }

  failInterruptedAttempts(_id: string, before: number): Promise<void> {
    this.rows.filter((r) => r.status === 'queued' && r.attempt < before).forEach(fail);
    return Promise.resolve();
  }

  markSent(_id: string, attempt: number): Promise<void> {
    this.rowFor(attempt).status = 'sent';
    return Promise.resolve();
  }

  markFailed(_id: string, attempt: number, errorSummary: string): Promise<void> {
    Object.assign(this.rowFor(attempt), { status: 'failed', errorSummary });
    return Promise.resolve();
  }

  private rowFor(attempt: number): Row {
    return this.rows.find((row) => row.attempt === attempt) as Row;
  }
}

function fail(row: Row): void {
  row.status = 'failed';
}

const JOB: NotificationJob = {
  notificationId: '0196a1b2-0000-7000-8000-000000000001',
  templateKey: 'auth.login-code',
  recipient: { phone: '+233241234567' },
  params: { code: '482913' },
  channels: ['whatsapp', 'sms'],
};

function adapter(channel: 'whatsapp' | 'sms', outcome: 'ok' | 'fail') {
  const send = jest.fn(() =>
    outcome === 'ok'
      ? Promise.resolve()
      : Promise.reject(new ChannelDeliveryError(`${channel} responded with HTTP 500`)),
  );
  return { channel, send } satisfies ChannelAdapter;
}

function setup(whatsapp: 'ok' | 'fail', sms: 'ok' | 'fail') {
  const adapters = { whatsapp: adapter('whatsapp', whatsapp), sms: adapter('sms', sms) };
  const registry: AdapterRegistry = new Map([
    ['whatsapp', adapters.whatsapp],
    ['sms', adapters.sms],
  ]);
  const logs = new InMemoryLogs();
  const config = { values: { notifications: { attemptsPerChannel: 2 } } } as AppConfigService;
  const handler = new NotificationDeliveryHandler(
    config,
    logs as unknown as NotificationLogRepository,
    registry,
  );
  const run = (retryCount: number) =>
    handler.handle([{ data: JOB, retryCount } as Job<NotificationJob>]);
  return { adapters, logs, run, handler };
}

describe('NotificationDeliveryHandler', () => {
  beforeEach(() => {
    jest.spyOn(Logger.prototype, 'warn').mockImplementation(() => undefined);
    jest.spyOn(Logger.prototype, 'error').mockImplementation(() => undefined);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('logs one sent row on whatsapp with a masked recipient', async () => {
    const { logs, run } = setup('ok', 'ok');
    await run(0);
    expect(logs.rows).toMatchObject([
      { attempt: 1, channel: 'whatsapp', recipientRef: '+233******567', status: 'sent' },
    ]);
  });

  it('retries whatsapp, falls back to sms and writes one row per attempt', async () => {
    const { adapters, logs, run } = setup('fail', 'ok');
    await expect(run(0)).rejects.toThrow('whatsapp responded with HTTP 500');
    await expect(run(1)).rejects.toThrow();
    await run(2);
    expect(logs.rows.map((row) => [row.attempt, row.channel, row.status])).toEqual([
      [1, 'whatsapp', 'failed'],
      [2, 'whatsapp', 'failed'],
      [3, 'sms', 'sent'],
    ]);
    expect(adapters.whatsapp.send).toHaveBeenCalledTimes(2);
    expect(adapters.sms.send).toHaveBeenCalledTimes(1);
  });

  it('ends with a failed row when every channel fails and never drops the failure', async () => {
    const { logs, run } = setup('fail', 'fail');
    for (const retryCount of [0, 1, 2, 3]) {
      await expect(run(retryCount)).rejects.toThrow();
    }
    expect(logs.rows).toHaveLength(4);
    expect(logs.rows.every((row) => row.status === 'failed')).toBe(true);
    expect(logs.rows[3]).toMatchObject({
      channel: 'sms',
      errorSummary: 'sms responded with HTTP 500',
    });
  });

  it('sends nothing on a redelivery of the same attempt or after a sent row', async () => {
    const { adapters, run } = setup('ok', 'ok');
    await run(0);
    await run(0);
    await run(1);
    expect(adapters.whatsapp.send).toHaveBeenCalledTimes(1);
    expect(adapters.sms.send).not.toHaveBeenCalled();
  });

  it('marks an attempt that never finished as failed on the next attempt', async () => {
    const { logs, run } = setup('ok', 'ok');
    logs.rows.push({ attempt: 1, channel: 'whatsapp', recipientRef: 'x', status: 'queued' });
    await run(1);
    expect(logs.rows.map((row) => row.status)).toEqual(['failed', 'sent']);
  });

  it('fails the attempt instead of sending an empty message when the template is gone', async () => {
    const { adapters, logs, handler } = setup('ok', 'ok');
    const job = { data: { ...JOB, templateKey: 'removed.template' }, retryCount: 0 };
    await expect(handler.handle([job as Job<NotificationJob>])).rejects.toThrow(
      'template not found',
    );
    expect(adapters.whatsapp.send).not.toHaveBeenCalled();
    expect(logs.rows[0]).toMatchObject({ status: 'failed', errorSummary: 'template not found' });
  });

  it('never logs the recipient or the code', async () => {
    const warn = jest.spyOn(Logger.prototype, 'warn').mockImplementation(() => undefined);
    const error = jest.spyOn(Logger.prototype, 'error').mockImplementation(() => undefined);
    const { run } = setup('fail', 'fail');
    for (const retryCount of [0, 1, 2, 3]) {
      await run(retryCount).catch(() => undefined);
    }
    const logged = JSON.stringify([...warn.mock.calls, ...error.mock.calls]);
    expect(logged).not.toContain('482913');
    expect(logged).not.toContain('233241234567');
    expect(logged).not.toContain('0241234567');
  });
});
