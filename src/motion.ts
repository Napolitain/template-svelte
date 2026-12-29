export interface Animation {
    play(): void;
    pause(): void;
    destroy(): void;
}

/** Leave the still image in place until the optional renderer is ready. */
export function watchMotion(
    surface: Element,
    button: HTMLButtonElement,
    load: () => Promise<Animation | undefined>,
): () => void {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const lifecycle = new AbortController();
    const { signal } = lifecycle;
    let visible = false;
    let started = false;
    let choice: boolean | undefined;
    let animation: Animation | undefined;

    function update(): void {
        if (!animation) return;
        const enabled = choice ?? !reduced.matches;
        button.textContent = enabled ? 'Pause' : 'Play';
        button.toggleAttribute('data-paused', !enabled);
        if (enabled && visible && !document.hidden) animation.play();
        else animation.pause();
    }

    async function start(): Promise<void> {
        started = true;
        try {
            const renderer = await load();
            if (!renderer) {
                destroy();
                return;
            }
            if (signal.aborted) {
                renderer.destroy();
                return;
            }
            animation = renderer;
            update();
            button.hidden = false;
        } catch (error) {
            destroy();
            console.info('Keeping the still image.', error);
        }
    }

    const observer = new IntersectionObserver(([entry]) => {
        if (signal.aborted) return;
        visible = entry?.isIntersecting ?? false;
        if (visible && !started) void start();
        else update();
    });
    observer.observe(surface);

    button.addEventListener(
        'click',
        () => {
            choice = !(choice ?? !reduced.matches);
            update();
        },
        { signal },
    );
    reduced.addEventListener('change', update, { signal });
    document.addEventListener('visibilitychange', update, { signal });
    function destroy(): void {
        if (signal.aborted) return;
        lifecycle.abort();
        observer.disconnect();
        animation?.destroy();
        button.hidden = true;
    }
    window.addEventListener(
        'pagehide',
        (event) => {
            if (!event.persisted) destroy();
        },
        { signal },
    );
    return destroy;
}
