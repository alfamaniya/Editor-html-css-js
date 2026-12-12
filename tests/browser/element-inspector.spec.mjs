import { expect, test } from '@playwright/test';

test('Element Inspector selects a Preview element and opens its information panel', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('textbox', { name: 'Editor html' }).fill('<main><button id="inspector-target" class="primary action">Inspect me</button></main>');
    const toggle = page.locator('#elementInspectorToggle');
    await expect(toggle).toBeVisible();
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');
    const target = page.frameLocator('#output').locator('#inspector-target');
    await target.hover();
    await expect(page.frameLocator('#output').locator('[data-editor-inspector-overlay]')).toBeVisible();
    await target.click();
    await expect(toggle).toHaveAttribute('aria-pressed', 'false');
    await expect(page.locator('#elementInspectorPanel')).toBeVisible();
    await expect(page.locator('#elementInspectorSummary')).toContainText('button#inspector-target');
    await expect(page.locator('#elementInspectorHTMLResults')).toContainText('index.html');
});

test('Element Inspector resolves CSS selectors and navigates to the matching source range', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('textbox', { name: 'Editor html' }).fill('<link rel="stylesheet" href="style.css"><div id="inspector-css-target" class="card">Card</div>');
    await page.locator('#tab-css').click();
    await page.getByRole('textbox', { name: 'Editor css' }).fill('#inspector-css-target { color: rgb(255, 0, 0); }');
    await expect(page.frameLocator('#output').locator('#inspector-css-target')).toHaveCSS('color', 'rgb(255, 0, 0)');
    await page.locator('#elementInspectorToggle').click();
    await page.frameLocator('#output').locator('#inspector-css-target').click();
    const result = page.locator('#elementInspectorCSSResults').getByRole('button').first();
    await expect(result).toContainText('style.css');
    await expect(result).toContainText('#inspector-css-target');
    await result.click();
    const cssEditor = page.getByRole('textbox', { name: 'Editor css' });
    await expect(cssEditor).toBeFocused();
    expect(await cssEditor.evaluate((element) => element.selectionEnd)).toBeGreaterThan(0);
});

test('Element Inspector cancellation preserves the Preview sandbox', async ({ page }) => {
    await page.goto('/');
    const frame = page.locator('#output');
    await expect(frame).toHaveAttribute('sandbox', 'allow-scripts allow-modals allow-forms allow-popups');
    await page.locator('#elementInspectorToggle').click();
    await expect(page.locator('#elementInspectorToggle')).toHaveAttribute('aria-pressed', 'true');
    await page.keyboard.press('Escape');
    await expect(page.locator('#elementInspectorToggle')).toHaveAttribute('aria-pressed', 'false');
    await expect(frame).not.toHaveAttribute('sandbox', /allow-same-origin/);
});

test('Element Inspector can be closed and reactivated for another selection', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('textbox', { name: 'Editor html' }).fill('<p id="inspector-repeat">Repeat</p>');
    await page.locator('#elementInspectorToggle').click();
    await page.frameLocator('#output').locator('#inspector-repeat').click();
    await page.locator('#elementInspectorReselect').click();
    await expect(page.locator('#elementInspectorPanel')).toBeHidden();
    await expect(page.locator('#elementInspectorToggle')).toHaveAttribute('aria-pressed', 'true');
    await page.keyboard.press('Escape');
    await expect(page.locator('#elementInspectorToggle')).toHaveAttribute('aria-pressed', 'false');
});

test('Element Inspector ignores forged Preview selection messages while inactive', async ({ page }) => {
    await page.goto('/');
    await page.frameLocator('#output').locator('body').evaluate(() => {
        parent.postMessage({
            version: 1,
            type: 'inspector:select',
            element: {
                tag: 'button',
                id: 'forged',
                classes: [],
                path: 'button#forged',
                text: 'forged',
                matchedSelectors: []
            }
        }, '*');
    });
    await expect(page.locator('#elementInspectorPanel')).toBeHidden();
    await expect(page.locator('#elementInspectorSummary')).toBeEmpty();
});


test('Element Inspector refreshes source matches when editor content changes', async ({ page }) => {
    await page.goto('/');
    const htmlEditor = page.getByRole('textbox', { name: 'Editor html' });
    await htmlEditor.fill('<button id="inspector-stale-target">Before edit</button>');
    await page.locator('#elementInspectorToggle').click();
    await page.frameLocator('#output').locator('#inspector-stale-target').click();
    await expect(page.locator('#elementInspectorHTMLResults')).toContainText('index.html');
    await htmlEditor.fill('<p id="replacement-target">After edit</p>');
    await expect(page.locator('#elementInspectorHTMLResults')).toContainText('No source match found.');
});
