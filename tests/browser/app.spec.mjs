import { expect, test } from '@playwright/test';

test('loads the editor workspace and sandboxed preview', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle('HTML / CSS / JS Editor');
    await expect(page.getByRole('tab', { name: 'HTML' })).toBeVisible();
    await expect(page.getByRole('tab', { name: 'CSS' })).toBeVisible();
    await expect(page.getByRole('tab', { name: 'JavaScript' })).toBeVisible();
    await expect(page.locator('#output')).toHaveAttribute(
        'sandbox',
        'allow-scripts allow-modals allow-forms allow-popups'
    );
    await expect(page.frameLocator('#output').locator('body')).toBeVisible();
});

test('renders edited HTML in the live Preview iframe', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('textbox', { name: 'Editor html' }).fill(
        '<main id="pw-preview-marker">Playwright preview works</main>'
    );
    await expect(page.frameLocator('#output').locator('#pw-preview-marker'))
        .toHaveText('Playwright preview works');
});

test('enforces the Word Tree dialog focus cycle and Escape behavior', async ({ page }) => {
    await page.goto('/');

    // Exercise the real document-level keyboard handler with a minimal dialog DOM.
    // Opening the complete suggestion tree is covered by the product smoke checks;
    // this isolates focus behavior from the potentially large suggestion dataset.
    await page.evaluate(() => {
        document.getElementById('wordTreeModal').hidden = false;
        document.getElementById('wordTreeClose').focus();
    });

    const dialog = page.getByRole('dialog', { name: 'Word Tree' });
    await expect(dialog).toBeVisible();
    await expect(page.locator('#wordTreeClose')).toBeFocused();

    await page.keyboard.press('Shift+Tab');
    await expect(page.locator('#wordTreeFooterClose')).toBeFocused();

    await page.keyboard.press('Tab');
    await expect(page.locator('#wordTreeClose')).toBeFocused();

    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
});

test('creates a file through the File Manager', async ({ page }) => {
    await page.goto('/');
    await page.locator('#fileManagerOpenButton').click();
    await expect(page.locator('#fileExplorer')).toBeVisible();

    await page.locator('#feAddBtn').click();
    await expect(page.locator('#feNewForm')).toBeVisible();
    await page.locator('#feNewName').fill('pw-test.html');
    await page.locator('#feNewCreate').click();

    await expect(page.locator('#feList')).toContainText('pw-test.html');
});

test('switches the interface language and text direction', async ({ page }) => {
    await page.goto('/');
    await page.locator('#languageToggleButton').click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');

    await page.locator('#languageToggleButton').click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'fa');
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
});
