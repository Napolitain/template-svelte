import { AxeBuilder } from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test('updates the greeting and restores the default when cleared', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Hello, world!' })).toBeVisible();
    await expect(page.getByRole('status')).toHaveText('Hello, world!');

    await page.getByLabel('Your name').fill('  Ada  ');
    await expect(page.getByRole('status')).toHaveText('Hello, Ada!');

    await page.getByLabel('Your name').fill('<script>alert(1)</script>');
    await expect(page.getByRole('status')).toHaveText('Hello, <script>alert(1)</script>!');

    await expect(page.getByRole('heading').locator('*')).toHaveCount(0);

    await page.getByLabel('Your name').clear();
    await expect(page.getByRole('status')).toHaveText('Hello, world!');
});

test('fits a narrow screen and passes automated accessibility checks', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await page.goto('/');
    await page.getByLabel('Your name').fill('LongName'.repeat(6));
    await expect(page.getByRole('button')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
        360,
    );
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);
});

test.describe('without JavaScript', () => {
    test.use({ javaScriptEnabled: false });
    test('shows the postcard and greeting with no inert controls', async ({ page }) => {
        await page.goto('/');
        await expect(page.getByRole('heading', { name: 'Hello, world!' })).toBeVisible();
        await expect(page.getByRole('img')).toBeVisible();
        await expect(page.getByRole('button')).toBeHidden();
        await expect(page.getByRole('textbox')).toBeHidden();
    });
});

test('serves a tab icon and plain-text crawler rules', async ({ page }) => {
    await page.goto('/');
    const href = await page.locator('link[rel="icon"]').getAttribute('href', { timeout: 3000 });
    if (!href) throw new Error('Missing icon URL');
    const icon = await page.request.get(href);
    expect(icon.ok()).toBe(true);
    expect(icon.headers()['content-type']).toMatch(/^image\//);

    const rules = await page.request.get('/robots.txt');
    expect(rules.ok()).toBe(true);
    expect(rules.headers()['content-type']).toMatch(/^text\/plain/);
    expect(await rules.text()).toMatch(/^User-agent:\s*\S+/im);
});
