import { setTimeout as wait } from 'node:timers/promises';
import { chromium, type Browser, type Page } from '@playwright/test';
import { preview } from 'vite';
import { frameReport } from './frame-report.ts';

// Observe the page's own callbacks without adding an animation loop of our own.
function observeFrames() {
    const request = window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame = (callback) =>
        request((time) => {
            performance.mark('sample-frame', { startTime: time });
            callback(time);
        });
}

async function sample(page: Page, durationMs: number) {
    await page.evaluate(() => {
        performance.clearMarks('sample-frame');
    });
    await wait(durationMs);
    return page.evaluate(() =>
        performance.getEntriesByName('sample-frame', 'mark').map((entry) => entry.startTime),
    );
}

function loadMetrics() {
    let scriptBytes = 0;
    let imageBytes = 0;
    for (const resource of performance.getEntriesByType('resource')) {
        if (!(resource instanceof PerformanceResourceTiming)) continue;
        const path = new URL(resource.name).pathname;
        if (/\.m?js$/i.test(path)) scriptBytes += resource.encodedBodySize;
        if (/\.(svg|png|jpe?g|gif|webp|avif)$/i.test(path)) imageBytes += resource.encodedBodySize;
    }
    const paint = performance.getEntriesByName('first-contentful-paint', 'paint')[0];
    return { scriptBytes, imageBytes, fcpMs: paint ? Math.round(paint.startTime) : null };
}

async function measure(browser: Browser, url: string) {
    const page = await browser.newPage({
        viewport: { width: 1440, height: 900 },
        reducedMotion: 'no-preference',
    });
    try {
        await page.addInitScript(observeFrames);
        await page.goto(url);
        const pause = page.getByRole('button', { name: 'Pause' });
        await pause.waitFor({ timeout: 5000 });
        const frames = frameReport(await sample(page, 3000));
        const load = await page.evaluate(loadMetrics);
        const session = await page.context().newCDPSession(page);
        const { usedSize } = await session.send('Runtime.getHeapUsage');
        await pause.click();
        await page.getByRole('button', { name: 'Play' }).waitFor({ timeout: 5000 });
        const paused = await sample(page, 1000);
        return { ...load, heapBytes: usedSize, ...frames, pausedCallbacks: paused.length };
    } finally {
        await page.close();
    }
}

async function run(url: string) {
    const executablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH;
    const browser = await chromium.launch(executablePath ? { executablePath } : {});
    try {
        console.info(`Headless Chromium ${browser.version()} · 1440 × 900 · local preview`);
        console.info(
            'Callback intervals during 3 s of playback, then callback count over 1 s paused.',
        );
        const runs = [];
        for (let run = 1; run <= 3; run++) {
            runs.push({ run, ...(await measure(browser, url)) });
        }
        console.table(runs);
    } finally {
        await browser.close();
    }
}

const server = await preview({ preview: { host: '127.0.0.1', port: 0, open: false } });
try {
    const url = server.resolvedUrls?.local[0];
    if (!url) throw new Error('Vite did not provide a local preview URL');
    await run(url);
} finally {
    await server.close();
}
