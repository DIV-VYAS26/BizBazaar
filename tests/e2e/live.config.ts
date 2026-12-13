import { defineConfig, devices } from '@playwright/test';
import path from 'node:path';
import { randomBytes } from 'node:crypto';

const root = path.resolve(__dirname, '../..');
const production = process.env.PLAYWRIGHT_PRODUCTION === 'true';

const databaseUrl = process.env.TEST_DATABASE_URL;
if (!databaseUrl || !new URL(databaseUrl.replace('postgresql+psycopg:', 'postgresql:')).pathname.endsWith('_test')) {
  throw new Error('Live tests require TEST_DATABASE_URL pointing to a disposable *_test database');
}

export default defineConfig({
  testDir: '.', testMatch: ['live-journey.spec.ts', 'business-journey.spec.ts'], timeout: 90_000, workers: 1,
  forbidOnly: !!process.env.CI, retries: 0,
  use: { baseURL: 'http://127.0.0.1:13001', trace: 'off' },
  webServer: [
    { command: '.venv/bin/uvicorn app.main:app --host 127.0.0.1 --port 18001', cwd: root,
      url: 'http://127.0.0.1:18001/api/v1/health', reuseExistingServer: false,
      env: { DATABASE_URL: databaseUrl, APP_ENV: 'local', DEMO_ENABLED: 'true',
        ANALYTICS_MODE: 'real', ALLOWED_ORIGINS: '["http://127.0.0.1:13001"]',
        MAIL_ENCRYPTION_KEY: randomBytes(32).toString('base64'), MAIL_DELIVERY_MODE: 'outbox',
        PUBLIC_BASE_URL: 'http://127.0.0.1:13001' } },
    { command: production
        ? 'node ../../node_modules/next/dist/bin/next build --webpack && node ../../node_modules/next/dist/bin/next start --hostname 127.0.0.1 --port 13001'
        : 'node ../../node_modules/next/dist/bin/next dev --webpack --hostname 127.0.0.1 --port 13001', cwd: path.join(root, 'apps/web'),
      url: 'http://127.0.0.1:13001', reuseExistingServer: false, timeout: 120_000,
      env: { NEXT_PUBLIC_API_MODE: 'live', NEXT_PUBLIC_API_BASE_URL: 'http://127.0.0.1:18001/api/v1',
        BIZBAZAAR_NEXT_DIST_DIR: production ? '.next-live-prod' : '.next-live',
        NEXT_TELEMETRY_DISABLED: '1' } },
  ],
  projects: [{ name: 'chromium-live', use: { ...devices['Desktop Chrome'] } }],
});
