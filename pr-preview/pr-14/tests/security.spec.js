const { test, expect } = require('@playwright/test');

test.describe('Security tests', () => {
  test('should not have XSS vulnerability in history table via date field', async ({ page }) => {
    // Inject malicious data into localStorage
    await page.addInitScript(() => {
      const maliciousEntry = {
        date: '<img src=x onerror="window.xssDetected=true">',
        total: 35,
        breakdown: { hurt: 5, hunger: 5, hydra: 5, hygiene: 5, happy: 5, mobility: 5, days: 5 },
        observations: 'Malicious entry'
      };
      localStorage.setItem('petQoL_History', JSON.stringify([maliciousEntry]));
    });

    await page.goto('/');

    // Wait for history table to render
    await expect(page.locator('.history-container')).toBeVisible();

    // Check if XSS was executed
    const xssDetected = await page.evaluate(() => window.xssDetected);
    expect(xssDetected).toBeUndefined();
  });

  test('should not have XSS vulnerability in history table via total field', async ({ page }) => {
    // Inject malicious data into localStorage
    await page.addInitScript(() => {
      const maliciousEntry = {
        date: new Date().toISOString(),
        total: '<img src=x onerror="window.xssDetectedTotal=true">',
        breakdown: { hurt: 5, hunger: 5, hydra: 5, hygiene: 5, happy: 5, mobility: 5, days: 5 },
        observations: 'Malicious entry total'
      };
      localStorage.setItem('petQoL_History', JSON.stringify([maliciousEntry]));
    });

    await page.goto('/');

    // Wait for history table to render
    await expect(page.locator('.history-container')).toBeVisible();

    // Check if XSS was executed
    const xssDetected = await page.evaluate(() => window.xssDetectedTotal);
    expect(xssDetected).toBeUndefined();
  });
});
