import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module.js';
import { configureApp } from './app.setup.js';
import { AppConfigService, ConfigurationError } from './shared/config/index.js';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create<NestExpressApplication>(AppModule.register(), {
    rawBody: true,
    bufferLogs: true,
    abortOnError: false,
  });
  configureApp(app);
  app.enableShutdownHooks();
  await app.listen(app.get(AppConfigService).values.port);
}

bootstrap().catch((error: unknown) => {
  const message = error instanceof ConfigurationError ? error.message : String(error);
  process.stderr.write(`Failed to start: ${message}\n`);
  process.exit(1);
});
