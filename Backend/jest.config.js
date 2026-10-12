import { baseConfig } from './jest.base.config.js';

export default {
  ...baseConfig,
  testMatch: ['<rootDir>/src/**/*.spec.ts', '<rootDir>/test/boundaries/**/*.spec.ts'],
};
