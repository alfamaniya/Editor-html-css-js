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


test('keeps the tools sidebar backdrop lightweight and preserves drawer behavior', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');

    // Settings is a header action outside the tools sidebar; verify it before
    // opening the backdrop that intentionally covers the page behind the drawer.
    await expect(page.locator('#btnSettings')).toBeVisible();
    await page.locator('#btnSettings').click();
    await expect(page.locator('#settingsTitle')).toBeVisible();
    await page.locator('#btnSettingsSaveReturn').click();
    await expect(page.locator('#settingsTitle')).toBeHidden();

    const backdrop = page.locator('#toolbarSidebarBackdrop');
    await page.locator('#toolbarSidebarOpen').click();
    await expect(backdrop).toBeVisible();
    await expect(backdrop).toHaveClass(/is-visible/);
    await expect(backdrop).toHaveCSS('opacity', '1');
    await expect(backdrop).toHaveCSS('backdrop-filter', 'none');
    expect(await backdrop.evaluate((element) => getComputedStyle(element).transitionProperty)).toContain('opacity');
    await expect(backdrop).toHaveCSS('transition-duration', '0.26s');

    // Word Tree is part of the sidebar and must remain available above the backdrop.
    await expect(page.locator('#btnWordTree')).toBeVisible();
    await page.locator('#btnWordTree').click();
    await expect(page.locator('.word-tree-dialog')).toBeVisible();
    await page.locator('#wordTreeClose').click();

    await expect(page.locator('body')).toHaveClass(/toolbar-sidebar-active/);
    await expect(page.locator('body')).toHaveCSS('overflow', 'hidden');
    await backdrop.click({ position: { x: 12, y: 12 } });
    await expect(backdrop).toHaveClass(/is-closing/);
    await expect(backdrop).toHaveCSS('pointer-events', 'auto');
    await expect(backdrop).toHaveAttribute('aria-hidden', 'true');
    await expect(page.locator('#toolbarSidebar')).toHaveAttribute('aria-hidden', 'false');
    await expect(page.locator('#toolbarSidebar')).toHaveAttribute('role', 'dialog');
    await expect(page.locator('body')).toHaveClass(/toolbar-sidebar-active/);
    await expect(page.locator('body')).not.toHaveClass(/toolbar-sidebar-open/);
    await expect(page.locator('body')).toHaveCSS('overflow', 'hidden');
    await expect(backdrop).toBeHidden();
    await expect(backdrop).not.toHaveClass(/is-closing/);
    await expect(page.locator('body')).not.toHaveClass(/toolbar-sidebar-active/);
    await expect(page.locator('#toolbarSidebar')).toHaveAttribute('aria-hidden', 'true');
    await expect(page.locator('#toolbarSidebar')).not.toHaveAttribute('role', 'dialog');
    await expect(page.locator('#toolbarSidebarOpen')).toBeFocused();
});

test('versions every local stylesheet and script from the HTML release identifier', async ({ page }) => {
    await page.goto('/');

    const version = await page.locator('meta[name="app-version"]').getAttribute('content');
    expect(version).toMatch(/^[0-9]{4}\.[0-9]{2}\.[0-9]{2}\.[0-9]+$/);

    const localAssets = await page.locator('link[rel="stylesheet"][href], script[src]').evaluateAll((elements) => {
        return elements.map((element) => {
            const rawUrl = element.getAttribute('href') || element.getAttribute('src');
            const url = new URL(rawUrl, window.location.href);
            return url.origin === window.location.origin ? url : null;
        }).filter(Boolean).map((url) => ({ pathname: url.pathname, version: url.searchParams.get('v') }));
    });

    expect(localAssets.length).toBeGreaterThan(0);
    for (const asset of localAssets) expect(asset.version, asset.pathname).toBe(version);
});

test('retains the File Manager backdrop blur', async ({ page }) => {
    await page.goto('/');
    await page.locator('#fileManagerOpenButton').click();

    const backdrop = page.locator('#fileManagerBackdrop');
    await expect(backdrop).toBeVisible();
    await expect(backdrop).toHaveClass(/is-visible/);
    await expect(backdrop).toHaveCSS('backdrop-filter', 'blur(4px)');

    await backdrop.click({ position: { x: 12, y: 12 } });
    await expect(backdrop).toHaveAttribute('aria-hidden', 'true');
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
    await page.locator('#toolbarSidebarOpen').click();
    await expect(page.locator('#btnWordTree')).toBeVisible();
    await page.locator('#btnWordTree').click();

    const dialog = page.locator('#wordTreeModal [role="dialog"]');
    await expect(dialog).toHaveAttribute('aria-modal', 'true');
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
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');

    await page.locator('#languageToggleButton').click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'fa');
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');

    await page.locator('#languageToggleButton').click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');
});

test('defaults to English LTR and localizes settings, backup, and Word Tree content', async ({ page }) => {
    await page.addInitScript(() => localStorage.removeItem('editor-v-language'));
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');

    await page.locator('#btnSettings').click();
    await expect(page.locator('#settingsTitle')).toHaveText('Application settings');
    await page.locator('[data-settings-nav="settingsBackupRestoreCard"]').click();
    await expect(page.locator('#settingsBackupRestoreTitle')).toHaveText('Backup and restore');
    await expect(page.locator('#backupRestoreStatus')).toHaveText('Ready to create or restore a backup.');
    await page.locator('#backupRestoreFile').setInputFiles({
        name: 'invalid.json',
        mimeType: 'application/json',
        buffer: Buffer.from('not-json')
    });
    await expect(page.locator('#backupRestoreStatus')).toHaveText('The JSON file is invalid or incomplete.');

    await page.locator('#btnSettingsSaveReturn').click();
    await page.locator('#toolbarSidebarOpen').click();
    await page.locator('#btnWordTree').click();
    await page.locator('#wordTreeExpand').click();
    await expect(page.locator('#wordTreeContent .word-tree-leaf').first()).toBeVisible();
    await page.locator('#wordTreeContent .word-tree-leaf').first().click();
    await expect(page.locator('#wordDetailDescription')).not.toContainText(/[\u0600-\u06FF]/);
    await expect(page.locator('#wordDetailDescription')).toHaveCSS('direction', 'ltr');
    await expect(page.locator('#wordDetailCode')).not.toBeEmpty();

    await page.locator('#wordDetailClose').click();
    await page.locator('#wordTreeClose').click();
    await page.locator('#toolbarSidebarClose').click();
    await page.locator('#languageToggleButton').click();
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
    await page.locator('#toolbarSidebarOpen').click();
    await page.locator('#btnWordTree').click();
    await expect(page.locator('.word-tree-dialog')).toHaveCSS('direction', 'rtl');
    await page.locator('#wordTreeExpand').click();

    const firstLeaf = page.locator('#wordTreeContent .word-tree-leaf').first();
    const leafCodeLabel = await firstLeaf.textContent();
    await expect(page.locator('#wordTreeContent')).toContainText('عناصر');
    await expect(firstLeaf).toHaveText(leafCodeLabel);
    await expect(firstLeaf).toHaveAttribute('title', /نمایش جزئیات و نمونه/);
});

test('Suggestion Manager follows the selected interface direction', async ({ page }) => {
    await page.addInitScript(() => localStorage.removeItem('editor-v-language'));
    await page.goto('/');
    await page.locator('#btnSettings').click();
    await page.locator('#btnSuggestionManager').click();

    const manager = page.locator('#suggestionManagerModal');
    await expect(manager).toBeVisible();
    await expect(manager).toContainText('Manage suggestions');
    await expect(manager).toHaveAttribute('dir', 'ltr');

    await page.evaluate(() => window.ProjectI18n.setLanguage('fa'));
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
    await expect(manager).toHaveAttribute('dir', 'rtl');

    await page.evaluate(() => window.ProjectI18n.setLanguage('en'));
    await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');
    await expect(manager).toHaveAttribute('dir', 'ltr');
});

test('preserves the selected language after reload', async ({ page }) => {
    await page.addInitScript(() => {
        if (localStorage.getItem('editor-v-language') === null) {
            localStorage.setItem('editor-v-language', 'fa');
        }
    });
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('lang', 'fa');
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');

    await page.locator('#languageToggleButton').click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');
});

test('falls back to English when the stored language is invalid', async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('editor-v-language', 'invalid'));
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');
});

test('continues when language storage is unavailable', async ({ page }) => {
    await page.addInitScript(() => {
        Storage.prototype.getItem = () => { throw new Error('Storage blocked'); };
        Storage.prototype.setItem = () => { throw new Error('Storage blocked'); };
    });
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');

    await page.locator('#languageToggleButton').click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'fa');
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
});

test('does not translate user-authored editor code', async ({ page }) => {
    await page.goto('/');
    const editor = page.getByRole('textbox', { name: 'Editor html' });
    const userCode = '<p>متن نمونهٔ کاربر</p>';
    await editor.fill(userCode);
    await page.locator('#languageToggleButton').click();
    await page.locator('#languageToggleButton').click();
    await expect(editor).toHaveValue(userCode);
});

test('matches specific templates and translates nested dynamic placeholders', async ({ page }) => {
    await page.goto('/');
    const wordTreeDescription = await page.evaluate(() => window.ProjectI18n.t(
        'تگ «a» بخشی از ساختار سند HTML است. برای ایجاد پیوند به بخش دیگری از صفحه یا یک نشانی اینترنتی استفاده می‌شود. نمونهٔ زیر شکل پایهٔ استفاده از این تگ را نشان می‌دهد.'
    ));
    expect(wordTreeDescription).toContain('The “a” tag is part of an HTML document');
    expect(wordTreeDescription).not.toMatch(/[\u0600-\u06FF]/);

    await page.locator('#languageToggleButton').click();
    const restorePrompt = await page.evaluate(() => window.ProjectI18n.t(
        'These sections will replace current data: Workspace settings and preferences, Project and editor files. A separate backup of the current sections will be requested before replacement. Make sure your browser saves it.'
    ));
    expect(restorePrompt).toContain('این بخش‌ها جایگزین داده‌های فعلی می‌شوند: تنظیمات و ترجیحات محیط، پروژه و فایل‌های ویرایشگر');
});
