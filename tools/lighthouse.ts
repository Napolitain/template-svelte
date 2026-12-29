import { execFile } from 'node:child_process';
import { mkdir, readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { parseArgs, promisify } from 'node:util';
import { chromium } from '@playwright/test';
import { preview } from 'vite';
import { categories, summarize } from './lighthouse-report.ts';

const { values } = parseArgs({ options: { desktop: { type: 'boolean' } } });
const profile = values.desktop ? 'desktop' : 'mobile';
const directory = `.cache/lighthouse/${profile}`;
const chromePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH ?? chromium.executablePath();

// Use the installed CLI so each run gets a fresh browser profile.
async function audit(url: string, run: number): Promise<unknown> {
    const prefix = `${directory}/run-${String(run)}`;
    const args = [
        fileURLToPath(import.meta.resolve('lighthouse/cli/index.js')),
        url,
        '--chrome-flags=--headless=new',
        '--quiet',
        `--only-categories=${categories.join(',')}`,
        '--output=html',
        '--output=json',
        `--output-path=${prefix}`,
    ];
    if (values.desktop) args.push('--preset=desktop');
    const { stderr } = await promisify(execFile)(process.execPath, args, {
        env: { ...process.env, CHROME_PATH: chromePath },
    });
    if (stderr) console.warn(stderr);
    return JSON.parse(await readFile(`${prefix}.report.json`, 'utf8'));
}

await mkdir(directory, { recursive: true });
const server = await preview({ preview: { host: '127.0.0.1', port: 0, open: false } });
try {
    const url = server.resolvedUrls?.local[0];
    if (!url) throw new Error('Vite did not provide a local preview URL');
    const runs: unknown[] = [];
    for (let i = 1; i <= 3; i++) {
        console.info(`Measuring ${profile} load ${String(i)}/3…`);
        runs.push(await audit(url, i));
    }
    console.info(`Lighthouse · ${profile} · target 100/100 per category`);
    console.table(summarize(runs));
    console.info(`Individual HTML and JSON reports in ${directory}/`);
} finally {
    await server.close();
}
