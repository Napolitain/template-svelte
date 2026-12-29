<script lang="ts">
    import { onMount } from 'svelte';
    import { greet } from './lib/greet';
    import { watchMotion } from './motion';

    let name = $state('');
    const greeting = $derived(greet(name));
    let canvas: HTMLCanvasElement;
    let toggle: HTMLButtonElement;

    onMount(() => {
        const surface = canvas;
        return watchMotion(surface, toggle, async () => {
            const { mount } = await import('./water');
            return mount(surface);
        });
    });
</script>

<main class="mx-auto flex min-h-dvh max-w-5xl flex-col justify-center gap-6 px-6 py-10 sm:px-12">
    <header class="flex min-h-11 items-center justify-between gap-3">
        <div class="flex items-center gap-3 text-lg font-semibold tracking-tight">
            <svg aria-hidden="true" width="36" height="32" viewBox="0 0 36 32">
                <circle cx="18" cy="12" r="10" fill="#ec582d" />
                <path d="M1 17H35M5 23H31M11 29H25" stroke="currentColor" stroke-width="3" />
            </svg>
            template-svelte
        </div>
        <button
            type="button"
            bind:this={toggle}
            id="motion"
            class="rounded-full border px-4 py-2 text-sm font-medium hover:bg-sky-100"
            hidden
        >
            Pause
        </button>
    </header>
    <div class="relative">
        <img
            src="/coast.svg"
            alt="The sun sets over a sailboat and a pine-covered coast."
            width="1000"
            height="450"
            class="w-full"
        />
        <canvas
            bind:this={canvas}
            aria-hidden="true"
            class="absolute inset-x-0 bottom-0 h-2/5 w-full"
        ></canvas>
    </div>
    <div class="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div role="status" class="min-w-0">
            <h1 class="font-serif text-5xl leading-tight tracking-tight wrap-anywhere sm:text-7xl">
                {greeting}
            </h1>
        </div>
        <div class="w-full shrink-0 sm:w-56">
            <label class="text-sm font-medium" for="name">Your name</label>
            <input
                type="text"
                name="name"
                id="name"
                bind:value={name}
                class="mt-1 w-full border-b py-2 text-lg placeholder:text-slate-600"
                autocomplete="given-name"
                placeholder="Type a name"
            />
        </div>
    </div>
</main>
