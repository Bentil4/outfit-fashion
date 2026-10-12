import { jest } from '@jest/globals';
import type { PrismaService } from '../database/index.js';
import { HEALTH_CHECK_TIMEOUT_MS, HealthService } from './health.service.js';

function serviceWith(queryRaw: () => Promise<unknown>): HealthService {
  return new HealthService({ $queryRaw: queryRaw } as unknown as PrismaService);
}

describe('HealthService', () => {
  afterEach(() => {
    jest.useRealTimers();
  });

  it('reports ok when the database answers', async () => {
    const service = serviceWith(() => Promise.resolve([{ '?column?': 1 }]));
    await expect(service.check()).resolves.toMatchObject({ database: 'reachable' });
  });

  it('answers 503 instead of hanging when the database never responds', async () => {
    jest.useFakeTimers();
    const service = serviceWith(() => new Promise(() => undefined));
    const outcome = service.check().catch((error: unknown) => error);
    await jest.advanceTimersByTimeAsync(HEALTH_CHECK_TIMEOUT_MS);
    expect(await outcome).toMatchObject({ envelope: { code: 'database_unreachable' } });
  });
});
