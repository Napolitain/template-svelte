import { expect, it, vi } from 'vitest';
import { createLoop } from '../../src/lib/loop';

it('runs one loop and excludes time spent paused from the next frame', () => {
    const frames = new Map<number, FrameRequestCallback>();
    let id = 0;
    const draw = vi.fn<(seconds: number) => void>();
    const loop = createLoop(draw, {
        requestAnimationFrame(callback) {
            frames.set(id, callback);
            return id++;
        },
        cancelAnimationFrame(key) {
            frames.delete(key);
        },
    });
    function tick(now: number) {
        const ready = [...frames.values()];
        frames.clear();
        for (const callback of ready) callback(now);
    }

    loop.play();
    loop.play();
    tick(1000);
    tick(1250);
    loop.pause();
    loop.pause();
    tick(3000);
    expect(frames.size).toBe(0);
    expect(draw.mock.calls).toEqual([[0], [0.25]]);

    loop.play();
    tick(4500);
    tick(5000);
    expect(draw.mock.calls).toEqual([[0], [0.25], [0.25], [0.75]]);
    loop.pause();
});
