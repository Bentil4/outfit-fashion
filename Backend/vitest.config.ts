import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    testTimeout: 30000,
    root: './',
    include: ['src/**/*.spec.ts', 'test/boundaries/**/*.spec.ts'],
  },
});
