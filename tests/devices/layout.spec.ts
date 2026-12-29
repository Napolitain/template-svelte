import { expect, test, type Page } from '@playwright/test';

async function expectReflow(page: Page) {
    await expect
        .poll(() =>
            page.evaluate(() => {
                const root = document.documentElement;
                return root.scrollWidth - root.clientWidth;
            }),
        )
        .toBe(0);
}

test('reflows an unbroken greeting down to the width of a zoomed desktop', async ({ page }) => {
    await page.goto('/');
    const name = 'LongName'.repeat(6);
    await page.getByLabel('Your name').fill(name);
    for (const width of [2560, 1440, 768, 320]) {
        await page.setViewportSize({ width, height: 900 });
        await expect(page.getByRole('status')).toHaveText(`Hello, ${name}!`);
        await expectReflow(page);
    }
});

async function expectDenseCanvas(page: Page) {
    await expect
        .poll(() =>
            page
                .locator('canvas')
                .evaluate(
                    (canvas: HTMLCanvasElement) =>
                        canvas.clientWidth > 0 &&
                        canvas.clientHeight > 0 &&
                        canvas.width === canvas.clientWidth * 2 &&
                        canvas.height === canvas.clientHeight * 2,
                ),
        )
        .toBe(true);
}

test.describe('high-density touch screen', () => {
    test.use({ hasTouch: true, deviceScaleFactor: 3, viewport: { width: 390, height: 844 } });

    test('caps pixel cost and keeps playback and input state across rotation', async ({ page }) => {
        await page.goto('/');
        const button = page.getByRole('button');
        const input = page.getByLabel('Your name');
        await expect(button).toHaveText('Pause');
        await expectDenseCanvas(page);
        await button.tap();
        await expect(button).toHaveText('Play');
        await input.fill('Ada');
        await page.setViewportSize({ width: 844, height: 390 });
        await expectReflow(page);
        await expectDenseCanvas(page);
        await expect(input).toHaveValue('Ada');
        await expect(button).toHaveText('Play');
        await button.tap();
        await expect(button).toHaveText('Pause');
    });
});
