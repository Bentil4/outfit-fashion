import { jest } from '@jest/globals';
import { Logger } from '@nestjs/common';
import type { AppConfigService } from '../../shared/config/index.js';
import { NotificationValidationError } from './domain/notification-validation.js';
import { NotificationsService } from './notifications.service.js';
import type { QueueService } from './queue/queue.service.js';

function setup(
  enqueue: () => Promise<string | null> = () => Promise.resolve('job-id'),
  retryDelaySeconds = 5,
) {
  const enqueueNotification = jest.fn(enqueue);
  const config = {
    values: {
      notifications: {
        channels: ['whatsapp', 'sms'],
        attemptsPerChannel: 2,
        retryDelaySeconds,
        sendTimeoutMs: 10000,
      },
    },
  } as unknown as AppConfigService;
  const queue = { enqueueNotification } as unknown as QueueService;
  return { service: new NotificationsService(config, queue), enqueueNotification };
}

const PHONE = { phone: '024 123 4567' };

describe('NotificationsService.send', () => {
  it('enqueues a normalised job with retries for every channel and calls no provider', async () => {
    const { service, enqueueNotification } = setup();
    const result = await service.send('auth.login-code', PHONE, { code: '482913' });
    expect(result.queued).toBe(true);
    const [job, options] = enqueueNotification.mock.calls[0] as unknown as [
      Record<string, unknown>,
      Record<string, unknown>,
    ];
    expect(job).toMatchObject({
      notificationId: result.notificationId,
      recipient: { phone: '+233241234567' },
      channels: ['whatsapp', 'sms'],
    });
    expect(options).toMatchObject({
      id: result.notificationId,
      retryLimit: 3,
      retryBackoff: true,
      retryDelay: 5,
      retryDelayMax: 300,
      expireInSeconds: 40,
    });
  });

  it('raises retryDelayMax when the configured delay is larger than the default cap', async () => {
    const { service, enqueueNotification } = setup(undefined, 600);
    await service.send('auth.login-code', PHONE, { code: '1' });
    const [, options] = enqueueNotification.mock.calls[0] as unknown as [
      unknown,
      { retryDelayMax: number },
    ];
    expect(options.retryDelayMax).toBe(600);
  });

  it('rejects an unknown template key before enqueueing', async () => {
    const { service, enqueueNotification } = setup();
    await expect(service.send('nope', PHONE, {})).rejects.toBeInstanceOf(
      NotificationValidationError,
    );
    expect(enqueueNotification).not.toHaveBeenCalled();
  });

  it('rejects missing params without echoing values', async () => {
    const { service, enqueueNotification } = setup();
    const outcome = service.send('auth.login-code', PHONE, { other: 'x' });
    await expect(outcome).rejects.toMatchObject({
      envelope: { code: 'notification_invalid', details: { problem: 'missing params: code' } },
    });
    expect(enqueueNotification).not.toHaveBeenCalled();
  });

  it('rejects a recipient that is not a Ghana number', async () => {
    const { service } = setup();
    await expect(
      service.send('auth.login-code', { phone: '12345' }, { code: '1' }),
    ).rejects.toBeInstanceOf(NotificationValidationError);
  });

  it('rejects a recipient with no contact for a configured channel', async () => {
    const { service } = setup();
    const outcome = service.send('auth.login-code', { email: 'a@b.co' }, { code: '1' });
    await expect(outcome).rejects.toBeInstanceOf(NotificationValidationError);
  });

  it('returns queued false instead of throwing when the queue is down', async () => {
    jest.spyOn(Logger.prototype, 'error').mockImplementation(() => undefined);
    const { service } = setup(() => Promise.reject(new Error('connect ECONNREFUSED')));
    await expect(service.send('auth.login-code', PHONE, { code: '1' })).resolves.toMatchObject({
      queued: false,
    });
    jest.restoreAllMocks();
  });
});
