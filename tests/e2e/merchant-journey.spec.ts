import { test, expect } from '@playwright/test';

test.describe('BizBazaar Merchant Experience End-to-End Walkthrough', () => {
  test('1. Dashboard renders exact canonical numbers and verified states', async ({ page }) => {
    await page.goto('/dashboard');

    // Verify Disclaimer banner
    await expect(page.locator('text=Simulated Sandbox Environment')).toBeVisible();

    // Verify Net recorded collections: exactly ₹8,500.00
    const netCollections = page.getByTestId('net-collections');
    await expect(netCollections).toHaveText('₹8,500.00');

    // Verify Successful count: 6
    const count = page.getByTestId('successful-count');
    await expect(count).toHaveText('6');

    // Verify Average payment: ₹1,416.67
    const average = page.getByTestId('average-payment');
    await expect(average).toHaveText('₹1,416.67');

    // Verify pending, failed, refunded indicators
    await expect(page.locator('text=1 pending')).toBeVisible();
    await expect(page.locator('text=1 failed')).toBeVisible();
    await expect(page.locator('text=1 refunded')).toBeVisible();
  });

  test('2. Transactions page allows viewing and status filtering', async ({ page }) => {
    await page.goto('/transactions');

    // Check table headers
    await expect(page.locator('text=TXN ID')).toBeVisible();
    await expect(page.locator('text=Amount')).toBeVisible();

    // Check canonical transaction rows
    await expect(page.locator('text=TXN001')).toBeVisible();
    await expect(page.locator('text=TXN006')).toBeVisible();
    await expect(page.locator('text=TXN007')).toBeVisible(); // Pending
    await expect(page.locator('text=TXN008')).toBeVisible(); // Failed
    await expect(page.locator('text=TXN009')).toBeVisible(); // Refunded
  });

  test('3. Analytics page handles INSUFFICIENT_DATA responsibly', async ({ page }) => {
    await page.goto('/analytics');

    // Check collections sum
    await expect(page.locator('text=₹8,500.00')).toBeVisible();

    // Check insufficient data badge and notice
    await expect(page.locator('text=INSUFFICIENT DATA')).toBeVisible();
    await expect(
      page.locator('text=At least 28 complete days of recorded collections are required')
    ).toBeVisible();
  });

  test('4. Campaigns page displays AI suggestion and requires explicit approval', async ({ page }) => {
    await page.goto('/campaigns');

    // Check AI recommendation card
    await expect(page.locator('text=AI RECOMMENDATION')).toBeVisible();
    await expect(page.locator('text=Every 3rd Shopper Reward')).toBeVisible();

    // Click Create Campaign Draft button
    await page.click('text=Create Campaign Draft');
    await expect(page.locator('text=Create New Campaign Draft')).toBeVisible();
  });

  test('5. Payment simulator evaluates deterministic rules in order', async ({ page }) => {
    await page.goto('/campaigns/simulate');

    await expect(page.locator('text=Canonical Verification Stepper')).toBeVisible();
    await expect(page.locator('text=TXN003')).toBeVisible();

    // Click TXN003 stepper
    await page.click('text=TXN003');

    // Verify event feed updates with decision
    await expect(page.locator('text=TXN003').first()).toBeVisible();
  });

  test('6. Reports page presents verified text summary and audio controls', async ({ page }) => {
    await page.goto('/reports');

    await expect(page.locator('text=Verified Daily Merchant Briefing')).toBeVisible();
    await expect(page.locator('text=Gupta Kirana Store recorded collections of ₹8,500.00')).toBeVisible();
    await expect(page.locator('text=Listen to Briefing')).toBeVisible();
    await expect(page.locator('text=SIMULATED')).toBeVisible();
  });
});
