import type { INestApplication, Type } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { AppModule } from '../../src/app.module.js';
import { configureApp } from '../../src/app.setup.js';
import { HTTP_CLIENT } from '../../src/modules/notifications/adapters/http-client.js';
import type { HttpClient } from '../../src/modules/notifications/adapters/http-client.js';
import { buildTestEnvironment } from './test-environment.js';

export interface TestAppOptions {
  controllers?: Type<unknown>[];
  databaseUrl?: string;
  environment?: Record<string, string>;
  httpClient?: HttpClient;
}

export async function createTestApp(options: TestAppOptions = {}): Promise<INestApplication> {
  const databaseUrl = options.databaseUrl ?? (process.env.THROWAWAY_DATABASE_URL as string);
  const builder = Test.createTestingModule({
    imports: [AppModule.register(buildTestEnvironment(databaseUrl, options.environment))],
    controllers: options.controllers ?? [],
  });
  if (options.httpClient) {
    builder.overrideProvider(HTTP_CLIENT).useValue(options.httpClient);
  }
  const moduleRef = await builder.compile();
  const app = moduleRef.createNestApplication({ logger: false });
  configureApp(app);
  await app.init();
  return app;
}
