import { defineConfig, devices } from '@playwright/test';
import process from 'node:process';

const port = Number(process.env.PORTFOLIO_TEST_PORT ?? '43817');
if (!Number.isInteger(port) || port < 1024 || port > 65535) {
  throw new Error('PORTFOLIO_TEST_PORT must be a port between 1024 and 65535.');
}
const url = `http://127.0.0.1:${port}`;

export default defineConfig({
  testDir: './tests/e2e',
  forbidOnly: true,
  use: { baseURL: url },
  webServer: {
    command: `npm run preview -- --ignore-lock --host 127.0.0.1 --port ${port}`,
    url,
    reuseExistingServer: false,
    stderr: 'pipe',
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],
});
