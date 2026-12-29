/** Summarize consecutive animation callback intervals with nearest-rank percentiles. */
export function frameReport(timestamps: readonly number[]) {
    const gaps: number[] = [];
    let previous: number | undefined;
    for (const time of timestamps) {
        if (!Number.isFinite(time) || time < 0 || (previous !== undefined && time < previous)) {
            throw new Error('Invalid animation timestamps');
        }
        // Several callbacks may run during the same browser frame.
        if (previous !== undefined && time > previous) gaps.push(time - previous);
        previous = time;
    }
    if (gaps.length === 0) throw new Error('No animation intervals observed');
    gaps.sort((a, b) => a - b);
    function percentile(fraction: number) {
        const value = gaps[Math.ceil(gaps.length * fraction) - 1];
        if (value === undefined) throw new Error('Missing interval');
        return Number(value.toFixed(2));
    }
    return {
        intervals: gaps.length,
        p50Ms: percentile(0.5),
        p95Ms: percentile(0.95),
        maxMs: percentile(1),
    };
}
