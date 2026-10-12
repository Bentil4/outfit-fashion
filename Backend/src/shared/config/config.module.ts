import { DynamicModule, Global, Module } from '@nestjs/common';
import type { RawEnvironment } from './app-config.js';
import {
  AppConfigService,
  ENVIRONMENT_SOURCE,
  readProcessEnvironment,
} from './app-config.service.js';

@Global()
@Module({})
export class ConfigModule {
  static forRoot(environment: RawEnvironment = readProcessEnvironment()): DynamicModule {
    return {
      module: ConfigModule,
      providers: [{ provide: ENVIRONMENT_SOURCE, useValue: environment }, AppConfigService],
      exports: [AppConfigService],
    };
  }
}
