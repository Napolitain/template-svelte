type Clock = Pick<Window, 'requestAnimationFrame' | 'cancelAnimationFrame'>;

/** Pause without counting time spent in the background. Repeated play calls share one loop. */
export function createLoop(draw: (seconds: number) => void, clock: Clock = window) {
    let frame: number | undefined;
    let previous: number | undefined;
    let seconds = 0;

    function step(now: number): void {
        if (previous !== undefined) seconds += (now - previous) / 1000;
        previous = now;
        frame = clock.requestAnimationFrame(step);
        draw(seconds);
    }

    return {
        play() {
            frame ??= clock.requestAnimationFrame(step);
        },
        pause() {
            if (frame === undefined) return;
            clock.cancelAnimationFrame(frame);
            frame = undefined;
            previous = undefined;
        },
    };
}
