import { defineConfig } from '@playwright/test';
import base from './playwright.config.ts';

export default defineConfig({
    ...base,
    testDir: './tests/visual',
    use: { ...base.use, reducedMotion: 'reduce' },
    snapshotPathTemplate: '{testDir}/reference/{platform}/{arg}{ext}',
    updateSnapshots: 'none',
    expect: { toHaveScreenshot: { animations: 'disabled', caret: 'hide', scale: 'css' } },
});
