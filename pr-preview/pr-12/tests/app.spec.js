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
});
