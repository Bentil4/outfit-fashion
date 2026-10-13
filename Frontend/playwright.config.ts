import { defineConfig, devices } from '@playwright/test';

const PROD_PORT = 4000;
const DEV_PORT = 4001;

const serverFor = (command: string, port: number) => ({
  command,
  url: `http://localhost:${port}`,
  env: { PORT: String(port) },
  reuseExistingServer: !process.env['CI'],
  timeout: 240_000,
});

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env['CI'],
  retries: process.env['CI'] ? 2 : 0,
  reporter: process.env['CI'] ? 'github' : 'list',
  use: { trace: 'on-first-retry' },
  projects: [
    {
      name: 'chromium',
      testIgnore: /components(-reduced-motion)?\.spec\.ts/,
      use: { ...devices['Desktop Chrome'], baseURL: `http://localhost:${PROD_PORT}` },
    },
    {
      // The /__components page exists only in a development build.
      name: 'components',
      testMatch: /components(-reduced-motion)?\.spec\.ts/,
      use: { ...devices['Desktop Chrome'], baseURL: `http://localhost:${DEV_PORT}` },
    },
  ],
  webServer: [
    serverFor('npm run serve:ssr:outfits-fashion-web', PROD_PORT),
    serverFor('npm run serve:ssr:dev', DEV_PORT),
  ],
});
