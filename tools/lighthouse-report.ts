export const categories = ['performance', 'accessibility', 'best-practices', 'seo'];
const metrics = {
    'first-contentful-paint': 'First Contentful Paint (ms)',
    'speed-index': 'Speed Index (ms)',
    'largest-contentful-paint': 'Largest Contentful Paint (ms)',
    'total-blocking-time': 'Total Blocking Time (ms)',
    'cumulative-layout-shift': 'Cumulative Layout Shift',
};

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null;
}

function read(report: unknown, key: string, score: boolean): number {
    const group = isRecord(report) ? report[score ? 'categories' : 'audits'] : undefined;
    const item = isRecord(group) ? group[key] : undefined;
    const value = isRecord(item) ? item[score ? 'score' : 'numericValue'] : undefined;
    if (typeof value !== 'number' || !Number.isFinite(value)) {
        throw new Error(`Missing or invalid Lighthouse value for ${key}`);
    }
    return score ? Math.round(value * 100) : Number(value.toFixed(4));
}

/** Keep all measurements visible and compute a separate median per row. */
export function summarize(reports: unknown[]) {
    if (reports.length !== 3) throw new Error('Expected three Lighthouse reports');
    function row(key: string, metric: string, score: boolean) {
        const values = reports.map((report) => read(report, key, score));
        const median = values.toSorted((a, b) => a - b)[1];
        return { metric, run1: values[0], run2: values[1], run3: values[2], median };
    }
    return [
        ...categories.map((id) => row(id, id, true)),
        ...Object.entries(metrics).map(([id, label]) => row(id, label, false)),
    ];
}
