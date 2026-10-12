import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from '../app.module.js';
import { configureApp } from '../app.setup.js';

const OUTPUT_PATH = resolve(import.meta.dirname, '../../openapi/openapi.json');

const OFFLINE_ENVIRONMENT = {
  NODE_ENV: 'test',
  LOG_LEVEL: 'silent',
  DATABASE_URL: 'postgresql://openapi:openapi@localhost:5432/openapi',
  SITE_URL: 'http://localhost:4200',
  NOTIFICATION_ADAPTER: 'stub',
  S3_ENDPOINT: 'http://localhost:9000',
  S3_BUCKET: 'openapi',
  S3_ACCESS_KEY: 'openapi',
  S3_SECRET_KEY: 'openapi',
};

async function generateOpenApiDocument(): Promise<void> {
  const app = await NestFactory.create<NestExpressApplication>(
    AppModule.register(OFFLINE_ENVIRONMENT),
    { logger: false },
  );
  configureApp(app);
  const options = new DocumentBuilder().setTitle('Outfit Fashion API').setVersion('1').build();
  const document = SwaggerModule.createDocument(app, options);
  await mkdir(dirname(OUTPUT_PATH), { recursive: true });
  await writeFile(OUTPUT_PATH, `${JSON.stringify(document, null, 2)}\n`);
  await app.close();
}

await generateOpenApiDocument();
