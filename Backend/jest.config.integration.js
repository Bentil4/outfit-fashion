import { baseConfig } from './jest.base.config.js';

export default {
  ...baseConfig,
  // Suites with a live notification worker share one pg-boss queue and steal each other's jobs.
  maxWorkers: 1,
  testTimeout: 120000,
  testMatch: ['<rootDir>/test/integration/**/*.int-spec.ts'],
  globalSetup: '<rootDir>/test/support/throwaway-database.ts',
  globalTeardown: '<rootDir>/test/support/drop-throwaway-database.ts',
};
