import { createLoop } from './lib/loop';
import type { Animation } from './motion';

// The canvas covers the water in the bottom 40% of the 1000 × 450 illustration.
function reflections(context: CanvasRenderingContext2D, seconds: number): void {
    context.clearRect(0, 0, 1000, 180);
    context.fillStyle = '#ffefaf';
    for (let i = 0; i < 80; i++) {
        const y = 4 + i * 2.2;
        const phase = i * 13.7 + seconds * 2;
        const x = 620 + Math.sin(i * 42) * (48 + y * 0.6) + Math.cos(phase) * 12;
        context.globalAlpha = (0.5 + 0.5 * Math.sin(phase)) * (1 - y / 180);
        context.fillRect(x, y, 10 + (i % 7) * 5, 1 + y / 90);
    }
}

export function mount(canvas: HTMLCanvasElement): Animation | undefined {
    const context = canvas.getContext('2d');
    if (!context) return;

    let time = 0;
    const loop = createLoop((seconds) => {
        time = seconds;
        reflections(context, time);
    });
    const resize = new ResizeObserver(() => {
        const density = Math.min(devicePixelRatio, 2);
        canvas.width = Math.round(canvas.clientWidth * density);
        canvas.height = Math.round(canvas.clientHeight * density);
        context.setTransform(canvas.width / 1000, 0, 0, canvas.height / 180, 0, 0);
        reflections(context, time);
    });
    resize.observe(canvas);

    return {
        ...loop,
        destroy() {
            loop.pause();
            resize.disconnect();
            context.clearRect(0, 0, 1000, 180);
        },
    };
}
