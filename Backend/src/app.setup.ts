import { ValidationPipe, VersioningType } from '@nestjs/common';
import type { INestApplication } from '@nestjs/common';
import helmet from 'helmet';
import { AppConfigService } from './shared/config/index.js';
import { AllExceptionsFilter, createValidationException } from './shared/errors/index.js';
import { NestPinoLogger, createLogger, createRequestLogger } from './shared/logging/index.js';

export function configureApp(app: INestApplication): void {
  const logger = createLogger(app.get(AppConfigService).values.logLevel);
  app.useLogger(new NestPinoLogger(logger));
  app.use(helmet());
  app.use(createRequestLogger(logger));
  app.setGlobalPrefix('api');
  app.enableVersioning({ type: VersioningType.URI, defaultVersion: '1' });
  app.useGlobalFilters(new AllExceptionsFilter(logger));
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      exceptionFactory: createValidationException,
    }),
  );
}
