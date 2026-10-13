import type { INestApplication, Type } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { AppModule } from '../../src/app.module.js';
import { configureApp } from '../../src/app.setup.js';
import { buildTestEnvironment } from './test-environment.js';

export async function createTestApp(
  options: { controllers?: Type<unknown>[]; databaseUrl?: string } = {},
): Promise<INestApplication> {
  const databaseUrl = options.databaseUrl ?? (process.env.THROWAWAY_DATABASE_URL as string);
  const moduleRef = await Test.createTestingModule({
    imports: [AppModule.register(buildTestEnvironment(databaseUrl))],
    controllers: options.controllers ?? [],
  }).compile();
  const app = moduleRef.createNestApplication({ logger: false });
  configureApp(app);
  await app.init();
  return app;
}
