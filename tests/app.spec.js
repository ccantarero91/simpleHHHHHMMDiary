const { test, expect } = require('@playwright/test');

test.describe('HHHMM Diary', () => {
  test.beforeEach(async ({ page }) => {
    // Log console messages from the browser
    page.on('console', msg => console.log('BROWSER:', msg.text()));

    // Mock Supabase to avoid network dependencies and hangs
    await page.addInitScript(() => {
      window.supabase = {
        createClient: () => ({
          auth: {
            onAuthStateChange: () => {},
            getSession: () => Promise.resolve({ data: { session: null }, error: null }),
            signInWithOAuth: () => Promise.resolve({ error: null }),
            signOut: () => Promise.resolve({ error: null })
          },
          from: () => ({
            select: () => ({
              order: () => Promise.resolve({ data: [], error: null }),
              eq: () => ({ single: () => Promise.resolve({ data: null, error: null }) })
            }),
            insert: () => Promise.resolve({ error: null }),
            delete: () => ({ eq: () => Promise.resolve({ error: null }) })
          })
        })
      };
      window.localStorage.clear();
    });
    await page.goto('/');
  });

  test('should have the correct title', async ({ page }) => {
    await expect(page).toHaveTitle(/Diario HHHHHMM/);
  });

  test('should allow saving a new entry and show it in history', async ({ page }) => {
    // Fill observations
    await page.fill('#observations', 'Test observation');

    // Change a slider value
    await page.locator('#hurt').evaluate(el => el.value = 8);
    await page.locator('#hurt').dispatchEvent('input');

    // Handle the alert
    page.on('dialog', async dialog => {
      expect(dialog.message()).toContain('Registro guardado con éxito');
      await dialog.dismiss();
    });

    // Click save button
    await page.click('#saveBtn');

    // Check if the record appears in the table
    const firstRow = page.locator('#historyTable tbody tr').first();
    await expect(firstRow).toBeVisible();

    // The table shows score, let's check it. Default is 5 for all.
    // We changed 'hurt' from 5 to 8. So total should be 5*6 + 8 = 38.
    await expect(firstRow).toContainText('38 / 70');
  });

  test('should show details in a modal', async ({ page }) => {
    await page.fill('#observations', 'Detailed observation');

    // Handle the alert
    page.on('dialog', dialog => dialog.dismiss());
    await page.click('#saveBtn');

    // Click on the detail icon (📝)
    await page.click('span[role="button"][aria-label="Ver detalle"]');

    // Check modal content
    await expect(page.locator('#helpModal')).toBeVisible();
    await expect(page.locator('#modalText')).toContainText('Detailed observation');
    await expect(page.locator('#modalText')).toContainText('- Dolor: 5'); // Default value
  });

  test('should show help modals for categories', async ({ page }) => {
    await page.click('button[data-id="hurt"]');
    await expect(page.locator('#helpModal')).toBeVisible();
    await expect(page.locator('#modalTitle')).toContainText('Dolor');
    await expect(page.locator('#modalText')).toContainText('¿El dolor está controlado?');
  });
});
