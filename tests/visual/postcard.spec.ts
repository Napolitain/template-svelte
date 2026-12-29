import { expect, test } from '@playwright/test';

const layouts = [
    { name: 'phone', width: 390, height: 844 },
    { name: 'tablet', width: 768, height: 1024 },
    { name: 'desktop', width: 1440, height: 900 },
    { name: 'ultrawide', width: 2560, height: 1080 },
];

for (const { name, width, height } of layouts) {
    test(`postcard on ${name}`, async ({ page }) => {
        await page.setViewportSize({ width, height });
        await page.goto('/');
        await expect(page.getByRole('button', { name: 'Play' })).toBeVisible();
        await expect(page.getByRole('img')).toHaveJSProperty('naturalWidth', 1000);
        await expect(page.locator('canvas')).toHaveAttribute('width', /^[1-9]\d*$/);
        if (name === 'tablet') {
            await page.keyboard.press('Tab');
            await page.keyboard.press('Tab');
            const input = page.getByLabel('Your name');
            await expect(input).toBeFocused();
            await input.fill('Alexandria');
        }
        await expect(page).toHaveScreenshot(`${name}.png`, { fullPage: true });
    });
}
