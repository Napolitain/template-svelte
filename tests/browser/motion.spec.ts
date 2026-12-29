import { expect, test, type Page } from '@playwright/test';

function pixels(page: Page) {
    return page.locator('canvas').evaluate((canvas: HTMLCanvasElement) => canvas.toDataURL());
}

async function twoFrames(page: Page) {
    await page.evaluate(
        () =>
            new Promise<void>((resolve) =>
                requestAnimationFrame(() => {
                    requestAnimationFrame(() => {
                        resolve();
                    });
                }),
            ),
    );
}

test('animates, pauses by keyboard, resumes and releases the surface', async ({ page }) => {
    await page.goto('/');
    const button = page.getByRole('button');
    await expect(button).toHaveText('Pause');
    const start = await pixels(page);
    await expect.poll(() => pixels(page)).not.toBe(start);
    await button.press('Enter');
    await expect(button).toHaveText('Play');
    const still = await pixels(page);
    await twoFrames(page);
    expect(await pixels(page)).toBe(still);
    await button.press('Space');
    await expect.poll(() => pixels(page)).not.toBe(still);
    await page.evaluate(() => dispatchEvent(new PageTransitionEvent('pagehide')));
    await expect(button).toBeHidden();
    await expect(page.getByRole('img')).toBeVisible();
});

test('respects motion preferences and stops drawing off screen', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    const button = page.getByRole('button');
    await expect(button).toHaveText('Play');
    await twoFrames(page);
    const reduced = await pixels(page);
    await twoFrames(page);
    expect(await pixels(page)).toBe(reduced);
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await expect(button).toHaveText('Pause');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await button.click();
    await expect(button).toHaveText('Pause');

    const canvas = page.locator('canvas');
    await canvas.evaluate((element) => {
        element.style.transform = 'translateY(200vh)';
    });
    await expect(canvas).not.toBeInViewport();
    await twoFrames(page);
    const hidden = await pixels(page);
    await twoFrames(page);
    expect(await pixels(page)).toBe(hidden);
    await canvas.evaluate((element) => {
        element.style.transform = '';
    });
    await expect(canvas).toBeInViewport();
    await expect.poll(() => pixels(page)).not.toBe(hidden);
});

test('keeps the SVG and input usable when Canvas 2D is unavailable', async ({ page }) => {
    await page.addInitScript(() => {
        HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement) {
            this.setAttribute('data-unavailable', '');
            return null;
        };
    });
    await page.goto('/');
    await expect(page.locator('canvas')).toHaveAttribute('data-unavailable', '');
    await expect(page.getByRole('img')).toBeVisible();
    await page.getByLabel('Your name').fill('Ada');
    await expect(page.getByRole('status')).toHaveText('Hello, Ada!');
    await expect(page.getByRole('button')).toBeHidden();
});

test('keeps the postcard usable when the optional renderer download fails', async ({ page }) => {
    await page.route('**/assets/water-*.js', (route) => route.abort());
    const failed = page.waitForEvent('requestfailed', (request) =>
        request.url().includes('/water-'),
    );
    await page.goto('/');
    await failed;
    await expect(page.getByRole('img')).toBeVisible();
    await expect(page.getByRole('button')).toBeHidden();
    await page.getByLabel('Your name').fill('Grace');
    await expect(page.getByRole('status')).toHaveText('Hello, Grace!');
});
