import { baseConfig } from './jest.base.config.js';

export default {
  ...baseConfig,
  testTimeout: 120000,
  testMatch: ['<rootDir>/test/integration/**/*.int-spec.ts'],
  globalSetup: '<rootDir>/test/support/throwaway-database.ts',
  globalTeardown: '<rootDir>/test/support/drop-throwaway-database.ts',
};
