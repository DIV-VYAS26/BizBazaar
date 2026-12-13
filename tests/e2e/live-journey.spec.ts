import { execFileSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import path from 'node:path';
import { test, expect } from '@playwright/test';

test('real browser -> authenticated API -> PostgreSQL -> campaign -> rewards', async ({ page }) => {
  // Provision only through the local CLI. Never place a test provisioning endpoint in the API.
  const provisioned = execFileSync('.venv/bin/python', ['-m', 'app.cli', 'create-demo-session',
    '--merchant-name', `Browser demo ${randomUUID()}`], {
    cwd: path.resolve(__dirname, '../..'),
    env: { ...process.env, DATABASE_URL: process.env.TEST_DATABASE_URL,
      APP_ENV: 'local', DEMO_ENABLED: 'true' }, encoding: 'utf8',
  });
  const credential = provisioned.trim().split('\n').at(-1)!;
  await page.goto('/connect');
  await page.getByLabel('One-time demo credential').fill(credential);
  await page.getByRole('button', { name: 'Connect to backend' }).click();
  await expect(page).toHaveURL(/\/transactions$/);
  await expect(page.getByRole('button', { name: 'Sign out' })).toBeVisible();

  await page.locator('#csv-file-input').setInputFiles({ name: 'labelled-demo.csv', mimeType: 'text/csv',
    buffer: Buffer.from(`transaction_id,amount_paise,currency,timestamp,status\nBROWSER_IMPORT,100000,INR,${new Date().toISOString()},SUCCESS\n`) });
  await expect(page.getByText('Import Validation Summary')).toBeVisible();
  await expect(page.getByRole('cell', { name: 'BROWSER_IMPORT', exact: true })).toBeVisible();

  await page.goto('/campaigns');
  await expect(page.getByText('Configured recommendation', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Create Campaign Draft', exact: true }).click();
  await page.getByLabel('Campaign Name', { exact: true }).fill('Browser reward campaign');
  await page.getByLabel('Every Nth Payment (N)', { exact: true }).fill('1');
  await page.getByRole('button', { name: 'Save Draft', exact: true }).click();
  await expect(page.getByText('Browser reward campaign', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Approve Terms', exact: true }).click();
  await page.getByRole('button', { name: 'Confirm & Approve Draft', exact: true }).click();
  await page.getByRole('button', { name: 'Activate Campaign', exact: true }).click();
  await page.getByRole('button', { name: 'Confirm & Activate', exact: true }).click();
  await expect(page.getByRole('button', { name: 'End Campaign', exact: true })).toBeVisible();

  await page.goto('/campaigns/simulate');
  await page.getByLabel('Transaction ID', { exact: true }).fill('BROWSER_PAYMENT');
  const responsePromise = page.waitForResponse(response => response.url().includes('/simulations/payments') && response.request().method() === 'POST');
  await page.getByRole('button', { name: 'Simulate Payment Event', exact: true }).click();
  const payment = await responsePromise;
  expect(payment.status()).toBe(200);
  expect((await payment.json()).decision).toBe('ISSUED');

  await page.goto('/reports');
  await expect(page.getByRole('cell', { name: 'BROWSER_PAYMENT', exact: true })).toBeVisible();
  await expect(page.getByText('Verified Daily Merchant Briefing', { exact: true })).toBeVisible();
  await expect(page.getByText(/recorded collections are ₹2,500.00 across 2/)).toBeVisible();
  await page.getByLabel('Summary language').selectOption('hi-IN');
  await expect(page.getByText(/दर्ज रिकॉर्ड में कुल संग्रह ₹2,500.00/)).toBeVisible();

  await page.goto('/dashboard');
  await expect(page.getByTestId('net-collections')).toHaveText('₹2,500.00');
  await expect(page.getByTestId('successful-count')).toHaveText('2');
  await expect(page.getByTestId('average-payment')).toHaveText('₹1,250.00');
  await page.goto('/analytics');
  await expect(page.getByText('INSUFFICIENT DATA', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Sign out', exact: true }).click();
  await expect(page).toHaveURL(/\/connect$/);
});
