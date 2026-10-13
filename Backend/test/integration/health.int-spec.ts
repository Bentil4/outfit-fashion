import type { INestApplication } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import type { PgBoss } from 'pg-boss';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from '@jest/globals';
import { AppModule } from '../../src/app.module.js';
import { configureApp } from '../../src/app.setup.js';
import { QueueService } from '../../src/modules/notifications/queue/queue.service.js';
import { buildTestEnvironment } from '../support/test-environment.js';

describe('GET /api/v1/health (real PostgreSQL)', () => {
  let app: INestApplication;
  let unreachableApp: INestApplication;

  beforeAll(async () => {
    app = await createApp(process.env.THROWAWAY_DATABASE_URL as string);
    unreachableApp = await createApp('postgresql://nobody:nothing@127.0.0.1:1/none');
  });

  afterAll(async () => {
    await app.close();
    await unreachableApp.close();
  });

  it('returns 200 with the database and the queue reachable', async () => {
    const response = await request(app.getHttpServer()).get('/api/v1/health').expect(200);
    expect(response.body).toEqual({ status: 'ok', database: 'reachable', queue: 'reachable' });
  });

  it('returns 503 with the error envelope when the database is unreachable', async () => {
    const response = await request(unreachableApp.getHttpServer())
      .get('/api/v1/health')
      .expect(503);
    expect(response.body).toEqual({
      code: 'database_unreachable',
      message: 'The database is not reachable.',
    });
  });

  it('returns 503 with the error envelope when the queue is unreachable', async () => {
    const queueDownApp = await createApp(process.env.THROWAWAY_DATABASE_URL as string);
    const { boss } = queueDownApp.get(QueueService) as unknown as { boss: PgBoss };
    await boss.stop({ graceful: false, close: true });
    const response = await request(queueDownApp.getHttpServer()).get('/api/v1/health').expect(503);
    expect(response.body).toEqual({
      code: 'queue_unreachable',
      message: 'The job queue is not reachable.',
    });
    await queueDownApp.close();
  });

  it('rejects unknown routes with the error envelope and a request id header', async () => {
    const response = await request(app.getHttpServer()).get('/api/v1/nope').expect(404);
    expect(response.body.code).toBe('not_found');
    expect(response.headers['x-request-id']).toBeDefined();
  });
});

async function createApp(databaseUrl: string): Promise<INestApplication> {
  const created = await NestFactory.create(AppModule.register(buildTestEnvironment(databaseUrl)), {
    logger: false,
  });
  configureApp(created);
  await created.init();
  return created;
}
