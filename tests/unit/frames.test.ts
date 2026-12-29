import { expect, test } from 'vitest';
import { frameReport } from '../../tools/frame-report.js';

test('groups callbacks in the same frame and keeps outliers visible', () => {
    const times = [0, 100, 100, 109, ...Array.from({ length: 18 }, (_, i) => 117 + i * 8)];
    expect(frameReport(times)).toEqual({ intervals: 20, p50Ms: 8, p95Ms: 9, maxMs: 100 });
    expect(frameReport([1, 17.6667])).toEqual({
        intervals: 1,
        p50Ms: 16.67,
        p95Ms: 16.67,
        maxMs: 16.67,
    });
});

test('rejects missing samples and malformed or backwards clocks', () => {
    for (const times of [[], [10], [10, 10]]) {
        expect(() => frameReport(times)).toThrow('No animation intervals');
    }
    for (const times of [
        [-1, 0],
        [1, NaN],
        [0, Infinity],
        [2, 1],
    ]) {
        expect(() => frameReport(times)).toThrow('Invalid animation timestamps');
    }
});
