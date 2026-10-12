import { Inject, Injectable } from '@nestjs/common';
import type { AppConfig, RawEnvironment } from './app-config.js';
import { loadConfig } from './load-config.js';

export const ENVIRONMENT_SOURCE = Symbol('ENVIRONMENT_SOURCE');

export function readProcessEnvironment(): RawEnvironment {
  return process.env;
}

@Injectable()
export class AppConfigService {
  readonly values: AppConfig;

  constructor(@Inject(ENVIRONMENT_SOURCE) environment: RawEnvironment) {
    this.values = loadConfig(environment);
  }
}
