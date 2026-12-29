import { expect, test } from 'vitest';
import { summarize } from '../../tools/lighthouse-report.js';

function report(score: number | null, shift = 0) {
    return {
        categories: {
            performance: { score },
            accessibility: { score: 1 },
            'best-practices': { score: 1 },
            seo: { score: 1 },
        },
        audits: {
            'first-contentful-paint': { numericValue: 700 },
            'speed-index': { numericValue: 750 },
            'largest-contentful-paint': { numericValue: 950 },
            'total-blocking-time': { numericValue: 0 },
            'cumulative-layout-shift': { numericValue: shift },
        },
    };
}

test('shows variation and reports each median independently, including zeros', () => {
    const rows = summarize([report(1, 0.07), report(0.62, 0.1), report(0.99)]);
    expect(rows).toContainEqual({
        metric: 'performance',
        run1: 100,
        run2: 62,
        run3: 99,
        median: 99,
    });
    expect(rows).toContainEqual({
        metric: 'Cumulative Layout Shift',
        run1: 0.07,
        run2: 0.1,
        run3: 0,
        median: 0.07,
    });
    expect(rows).toContainEqual({
        metric: 'Total Blocking Time (ms)',
        run1: 0,
        run2: 0,
        run3: 0,
        median: 0,
    });
});

test('rejects incomplete results instead of silently turning failures into scores', () => {
    expect(() => summarize([report(1), report(1)])).toThrow('three');
    for (const invalid of [undefined, {}, report(null), report(NaN)]) {
        expect(() => summarize([report(1), invalid, report(1)])).toThrow('performance');
    }
    expect(() => summarize([report(1), report(1, Infinity), report(1)])).toThrow(
        'cumulative-layout-shift',
    );
});
