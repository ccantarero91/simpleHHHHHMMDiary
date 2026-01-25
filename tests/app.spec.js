const { test, expect } = require('@playwright/test');

test.describe('HHHMM Diary', () => {
  test.beforeEach(async ({ page }) => {
    // Mock Supabase to avoid network requests and focus on UI logic
    await page.addInitScript(() => {
      window.supabase = {
        createClient: () => ({
          auth: {
            onAuthStateChange: (cb) => {
              cb('SIGNED_OUT', null);
              return { data: { subscription: { unsubscribe: () => {} } } };
            },
            getSession: async () => ({ data: { session: null } }),
            signInWithOAuth: async () => ({ error: null }),
            signOut: async () => ({ error: null }),
          },
          from: () => ({
            select: () => ({
              order: () => ({
                data: [],
                error: null
              })
            }),
            insert: async () => ({ error: null }),
            delete: async () => ({ error: null }),
          })
        })
      };
    });

    await page.goto('/');
  });

  test('should have the correct title', async ({ page }) => {
    await expect(page).toHaveTitle(/Diario HHHHHMM/);
  });

  test('should allow saving a new entry and show it in history', async ({ page }) => {
    await page.fill('#hunger', '8');
    await page.fill('#observations', 'Test observation');

    page.on('dialog', async dialog => {
      expect(dialog.message()).toContain('Registro guardado');
      await dialog.dismiss();
    });

    await page.click('#saveBtn');
    await expect(page.locator('.history-container')).toBeVisible();

    const firstRow = page.locator('#historyBody tr').first();
    await expect(firstRow).toContainText('38 / 70'); // 5*6 + 8 = 38
  });

  test('should show details in a modal', async ({ page }) => {
    await page.fill('#observations', 'Detailed observation');

    page.on('dialog', async dialog => await dialog.dismiss());
    await page.click('#saveBtn');

    await page.click('.detail-btn');
    await expect(page.locator('#detailModal')).toBeVisible();
    await expect(page.locator('#modalText')).toContainText('Detailed observation');
    await expect(page.locator('#modalText')).toContainText('Hambre: 5');
  });

  test('should show help modals for categories', async ({ page }) => {
    await page.click('button[data-id="hurt"]');
    await expect(page.locator('#helpModal')).toBeVisible();
    await expect(page.locator('#helpTitle')).toContainText('Dolor');
    await expect(page.locator('#helpText')).toContainText('¿El dolor está controlado?');
  });

  test('should have a collapsible information card', async ({ page }) => {
    const trigger = page.locator('.collapsible-trigger');
    const content = page.locator('#infoContent');

    // Initially collapsed
    await expect(content).toHaveCSS('max-height', '0px');
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');

    // Expand
    await trigger.click();
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    const maxHeight = await content.evaluate(el => el.style.maxHeight);
    expect(parseInt(maxHeight)).toBeGreaterThan(0);

    // Collapse
    await trigger.click();
    await expect(content).toHaveCSS('max-height', '0px');
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
  });

  test('should show entries in descending order of date', async ({ page }) => {
    page.on('dialog', async dialog => {
      if (dialog.message().includes('Registro guardado')) {
        await dialog.dismiss();
      }
    });

    const saveEntry = async (obs) => {
      await page.fill('#observations', obs);
      await page.click('#saveBtn');
    };

    await saveEntry('Oldest Entry');
    await page.waitForTimeout(100);
    await saveEntry('Newest Entry');

    const rows = page.locator('#historyBody tr');
    await expect(rows).toHaveCount(2);

    // First row should be 'Newest Entry'
    await rows.nth(0).locator('.detail-btn').click();
    await expect(page.locator('#modalText')).toContainText('Newest Entry');
    await page.click('#detailModal .close');

    // Second row should be 'Oldest Entry'
    await rows.nth(1).locator('.detail-btn').click();
    await expect(page.locator('#modalText')).toContainText('Oldest Entry');
    await page.click('#detailModal .close');
  });
});
