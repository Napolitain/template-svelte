# template-svelte

See [AGENTS.md](AGENTS.md) for the working, verification, performance and commit policies.
Project records: [decisions](docs/decisions.md), [architecture](docs/architecture.html) and
[security](docs/security.html). GitHub shows the HTML pages as source; open them from a checkout.

Minimal Svelte 5 frontend with TypeScript, Vite, Tailwind CSS and pnpm. Hooks via
[prek](https://prek.j178.dev), matching the other [templates](https://github.com/Napolitain/templates).

Review [browser permissions](docs/security.html#permissions) for each new feature
or dependency. Svelte escapes interpolated text. Keep untrusted values out of
`{@html}`. The starter ships without a Content Security Policy (CSP). Configure
one at the host to restrict which scripts and other resources the page may load.

```text
src/App.svelte     UI and Svelte state
src/lib/           reusable TypeScript logic and components
src/motion.ts      visibility, playback controls and cleanup
src/water.ts       optional Canvas 2D reflections
public/coast.svg   a still image that works without the renderer
tests/unit/        Vitest examples, including a fast-check property
tests/browser/     Playwright tests against the production build
```

## Optional Nix shell

Installing the tools directly on NixOS (or another OS) remains supported. The
optional shell supports x86_64/aarch64 Linux and Apple Silicon macOS. With Nix
flakes enabled:

```sh
nix develop --command "$SHELL"       # keep your shell, aliases and prompt
# Or: nix develop                   # use Nix's default Bash shell
```

Then run the normal development commands in this README. Each template has its own
`flake.nix` and `flake.lock`, using `github:NixOS/nixpkgs/nixpkgs-unstable`.
To refresh to the latest unstable packages, run `nix flake update nixpkgs`,
then leave and re-enter the shell. Commit the updated lock file with your project.

The shell supplies the latest Node.js package and pnpm; pnpm uses the project
version declared in `package.json`. On Linux it also supplies Chromium and sets
`PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH`, so skip the Playwright browser download.
On macOS, run `pnpm exec playwright install chromium` after installing dependencies.

## Start

Install Node.js 24+, the pnpm version in `package.json`, and prek.

```sh
pnpm install --frozen-lockfile
pnpm exec playwright install chromium
prek install                       # pre-commit + pre-push hooks
pnpm dev
```

On Linux, Playwright may also need system libraries: `pnpm exec playwright install --with-deps chromium`.
On NixOS, optionally point `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` at a compatible system Chromium.

## Checks

Browser tests start their own preview on port 4182. If another project uses it,
set `PLAYWRIGHT_PORT` to an available port, for example `export PLAYWRIGHT_PORT=4282`.

```sh
pnpm verify                        # formatting, lint, types, coverage, build, browser
pnpm test:watch                     # unit tests during development
prek run -a                        # autofix formatting/lint, then check types
prek run -a --hook-stage pre-push   # types, coverage, build, browser
```

- TypeScript: strict mode, checked indexed access, exact optional properties, unused-code checks,
  and checked JavaScript. App/unit files and Node tooling/browser tests have separate configurations.
- ESLint: strict type-aware TypeScript rules and the official Svelte recommended rules; autofixes
  run before Prettier. Svelte compiler warnings fail the type check, including accessibility warnings.
- Complexity: ESLint `complexity` limits cyclomatic complexity to 10; SonarJS
  `cognitive-complexity` limits cognitive complexity to 15. Both are errors in `pnpm lint`,
  pre-commit hooks and CI, including TypeScript inside Svelte scripts, tests and tooling.
  Limits live in `eslint.config.js`; refactor violations manually. These measure functions,
  not Svelte template markup. Only the SonarJS complexity rule is enabled.
- TypeScript stays on 6.0 while `svelte-check` and `typescript-eslint` require that API. Prettier
  owns JSON formatting as well, avoiding conflicts with prek's generic JSON formatter.
- Coverage: V8, minimum 80% each for statements, branches, functions and lines in `src/lib/**/*.ts`,
  including untested files. The report is in `coverage/index.html`. This measures TypeScript logic;
  UI behavior is exercised separately by Playwright.
- For optional **mutation testing**, [StrykerJS](https://stryker-mutator.io/docs/stryker-js/vitest-runner/)
  makes small changes to TypeScript code and reruns Vitest to see which changes the tests catch.
  This starter leaves StrykerJS uninstalled. No hook or continuous integration job requires it.
- CI: frozen dependency install and the same pre-commit/pre-push hooks on GitHub Actions.

Use `pnpm build` to generate `dist/` and `pnpm preview` to inspect it locally. Run `pnpm build`
before invoking `pnpm test:browser` directly. This is a client-rendered frontend; configure your
static host to serve `dist/`. Add routing, server APIs or deployment configuration when needed.

The starter uses Svelte 5 `$state`/`$derived`, a labeled input and a live greeting. Replace the
example and its tests when starting your project. No environment variables are required;
Vite variables prefixed with `VITE_` are public browser values and must not contain secrets.

## Graphics

Ask what the user wants to see and interact with. A graphic can be a small detail,
a full-screen experience or the entire working surface of an application.

| Technique    | A good fit                                                                         |
| ------------ | ---------------------------------------------------------------------------------- |
| HTML and CSS | Text, forms, layout, focus, transitions and simple motion                          |
| SVG          | Scalable illustrations, diagrams and charts with individually addressable elements |
| Canvas 2D    | Freehand drawing, particles, animated traces and many marks repainted each frame   |
| WebGL 2      | 3D scenes, shader effects, image processing or large batches of geometry           |

Use CSS keyframes or the Web Animations API to animate an element. Use
`requestAnimationFrame` for a continuous simulation. A viewport-sized canvas can use
`100dvh` with HTML controls above it. Resize the drawing buffer with its container,
budget pixels on dense displays and test keyboard, touch and orientation changes.

For [WebGL 2](https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/WebGL_best_practices),
request `getContext('webgl2')` on a fresh canvas. Handle failure and context loss,
rebuild resources after restoration and delete GPU objects on teardown. Keep the
still image or an accessible alternative available. Load a rendering library only
if the project needs one. No WebGL library ships with this example.

[App.svelte](src/App.svelte) keeps the postcard visible while
[the motion controller](src/motion.ts) waits for the canvas to enter view. It then
loads [the renderer](src/water.ts) to draw reflections over the SVG. A manual choice
overrides the motion preference for this page. The controller pauses hidden or
off-screen scenes and cleans up on unmount. If JavaScript is disabled, `index.html`
shows the same SVG and a greeting.

Use Svelte for declarative UI state and controls. Use `bind:this` and
[`onMount`](https://svelte.dev/docs/svelte/lifecycle-hooks) to connect a DOM
element to a renderer, returning a synchronous cleanup function. Keep frame
state and GPU resources local to the renderer. Update reactive state only when
the interface needs to reflect a change.

### Rich rendering options

Keep the core task usable while adding effects. This is **progressive enhancement**.
For example, the postcard still shows a sunset when the renderer cannot load.
Keep text and controls in HTML when a canvas fills the window.

- The [Web Animations API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Animations_API)
  gives scripts playback control over element animations, including seeking and reversing.
- [WebGPU](https://developer.mozilla.org/en-US/docs/Web/API/WebGPU_API) supports complex
  rendering and parallel computation on the graphics processing unit (GPU). Check for
  support in a secure context, handle device loss and provide a simpler rendering path.
- A [Web Worker](https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API)
  runs heavy computation away from the main thread. A worker can also draw via
  [OffscreenCanvas](https://developer.mozilla.org/en-US/docs/Web/API/OffscreenCanvas).
  Check support before transferring a canvas, measure message overhead and
  terminate the worker on teardown.
- [WebAssembly](https://developer.mozilla.org/en-US/docs/WebAssembly) can reuse
  compiled code for workloads such as geometry processing. Measure download,
  initialization and data transfer costs against a TypeScript implementation.

These are options for future projects. Review the [security policy](docs/security.html#permissions)
before adding new sources, workers or compiled modules.

## Browser coverage

The required Playwright suite runs in Chromium. It includes an axe accessibility
scan of a narrow screen with a long greeting. Inspect keyboard navigation, focus,
screen reader announcements and motion controls manually too.

For broader local coverage, install the two additional Playwright browsers on a
supported system. The optional Linux Nix shell provides only Chromium.

```sh
pnpm exec playwright install firefox webkit
pnpm test:engines
```

This optional command builds the site and runs the browser tests plus
[device scenarios](tests/devices/layout.spec.ts) in Chromium, Firefox and WebKit.
It simulates touch and a 3× pixel density, changes orientation and checks that
long text reflows from 2560 down to 320 CSS pixels without horizontal scrolling.
The narrow width models a 1280-pixel window at 400% zoom. Also try real browser
zoom and a physical touch screen. Only Chromium uses
`PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH`.

## Visual review

Review the running production page and its screenshots for every interface
change. Follow the [visual quality policy](AGENTS.md#visual-quality-policy).
The optional [Playwright comparisons](https://playwright.dev/docs/test-snapshots)
catch unintended changes to a reviewed image, also called a **baseline**.

```sh
pnpm test:visual     # build and compare without changing baselines
pnpm visual:update   # deliberately create or replace local platform baselines
```

[The four views](tests/visual/postcard.spec.ts) cover phone, tablet, desktop
and ultrawide layouts. Reduced motion keeps the reflections still. The tablet
view includes a wrapped greeting and keyboard focus. Check live motion separately.

The included [references](tests/visual/reference/darwin) use Playwright Chromium
on macOS (`darwin`). Keep the operating system, fonts and browser version consistent.
Missing references fail the comparison. On a new platform, capture with
`pnpm visual:update`, inspect every image under `tests/visual/reference/` and
rerun `pnpm test:visual`. When a comparison fails, inspect the actual image and
difference in `test-results/` before fixing the page or accepting a deliberate
design change. Commit only reviewed images with synthetic data.

## Rendering budgets

At project start, agree on the important journeys, devices, displays and network
conditions. A **performance budget** is a limit you choose for a given workload.
Record the baseline and any agreed targets with the project decisions.

| Area        | What to measure on the target device                                       |
| ----------- | -------------------------------------------------------------------------- |
| Transfer    | Compressed JavaScript and image bytes at first load and after lazy loading |
| Startup     | Time to first content, main content and the first usable control           |
| Interaction | Time from a tap or keystroke to visible feedback during motion             |
| Memory      | Peak usage and retained memory after repeated navigation or scene changes  |
| Motion      | Frame intervals during input, slow frames and work while idle              |

**Frame pacing** describes how evenly frames arrive. At 60 frames per second
(fps) the whole browser has about 16.67 milliseconds per frame. At 120 fps it
has 8.33 milliseconds. Choose targets for the experience and display. Leave time
for layout and painting. Use [animation timestamps](https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame)
to keep movement independent of refresh rate. Aim for zero unexpected layout
shifts, reserve space for artwork and stop continuous drawing when idle.

If profiling shows missed frames, try adaptive quality. For example, reduce
reflection count or cap the canvas resolution on a dense screen. Keep controls
legible, compare before and after, and check that motion still feels intentional.

### Measure the postcard

Run `pnpm measure` locally after [setup](#start). It builds the site, starts
a preview on a free loopback port and opens three fresh pages in headless
Chromium, one at a time. Each run samples three seconds of motion at 1440 × 900,
then counts callbacks for one second after Pause. It prints results and applies
no score threshold.

- `scriptBytes` and `imageBytes` sum [encoded response bodies](https://developer.mozilla.org/en-US/docs/Web/API/PerformanceResourceTiming/encodedBodySize)
  by file extension through playback. Inline assets and headers are excluded.
  Compression on the deployed host may differ.
- `fcpMs` is First Contentful Paint in milliseconds, or `null` if unavailable.
  `heapBytes` is a single sample of used JavaScript heap memory. Measure peak
  process and graphics memory separately.
- `intervals` counts gaps between distinct page animation callback timestamps.
  `p50Ms` and `p95Ms` use the 50th and 95th percentiles. At least 95% of
  intervals are at or below the latter value before rounding. Check `maxMs`
  for a single long stall. Expect zero `pausedCallbacks` on this postcard.

The tool observes page `requestAnimationFrame` callbacks. It cannot count frames
shown by a physical display or track animation in a worker. Confirm pacing,
memory and input latency in a real device trace. Adapt [the scenario](tools/measure.ts)
when replacing the postcard or its controls. This optional diagnostic runs
separately from hooks and continuous integration.

## Web performance

Aim for **100/100 in each of four Lighthouse categories** on mobile and
desktop. The targets are Performance, Accessibility, Best Practices and Search Engine
Optimization (SEO). Investigate a shortfall before trading away functionality
or visual quality. A perfect automated score still needs manual checks with a
keyboard, assistive technology and a real phone.

After [setup](#start), run either command from the project root.

```sh
pnpm lighthouse             # simulated mobile
pnpm lighthouse --desktop   # desktop
```

Each command builds the site, starts a local Vite preview on a free port and
audits the home page three times in Chromium. It prints each result and the
median (the middle value) for each row. Find individual reports under
`.cache/lighthouse/mobile/` or `.cache/lighthouse/desktop/`.
Open `run-1.report.html` to inspect the first run. The matching
`run-1.report.json` contains the measurements. The next run for that profile
replaces those reports.

This is an optional diagnostic. Low scores do not fail the command. Build,
browser and audit errors do. The command runs separately from `pnpm verify`,
Git hooks and continuous integration (CI).

The site serves a [tab icon](public/favicon.svg) and [crawler rules](public/robots.txt).
Replace the icon and review crawling before deployment. Crawler instructions
do not protect private content.

### Read the performance score

[Lighthouse scoring](https://developer.chrome.com/docs/lighthouse/performance/performance-scoring)
combines five measurements. The table shows the weights in Lighthouse 13.9.1.
Lower measurements are better. The device columns show the values for a
**90-point individual metric score** in this version. Use them to diagnose
slowdowns. Clearing these thresholds does not guarantee a perfect score.

| Measurement                    | Weight |   Mobile |  Desktop | What it tells you                                                  |
| ------------------------------ | -----: | -------: | -------: | ------------------------------------------------------------------ |
| First Contentful Paint (FCP)   |    10% | 1,800 ms |   934 ms | When the first text or image appears                               |
| Speed Index (SI)               |    10% | 3,387 ms | 1,311 ms | How quickly the visible page fills in                              |
| Largest Contentful Paint (LCP) |    25% | 2,500 ms | 1,200 ms | When the largest visible image or text block renders               |
| Total Blocking Time (TBT)      |    30% |   200 ms |   150 ms | Time beyond 50 ms in long main-thread tasks after FCP              |
| Cumulative Layout Shift (CLS)  |    25% |      0.1 |      0.1 | How much visible content shifts unexpectedly, scored without units |

Times are in milliseconds (ms). Open the browser's Performance panel
on `pnpm preview` after a build. Record a page load and try typing a name,
scrolling and pausing the reflections. Inspect long tasks, layout shifts and
frame timing. Repeat under the same device, network and cache conditions,
one run at a time. Compare the spread and any regressions.

### Check real visits

[Core Web Vitals](https://web.dev/articles/vitals) measure the experience of
real visitors. Aim for LCP ≤ 2.5 seconds, Interaction to Next Paint (INP)
≤ 200 ms and CLS ≤ 0.1. INP measures how long the page takes to show the
result of an interaction. Check the 75th percentile for each metric separately
on mobile and desktop, meaning at least 75% of visits with that measurement
meet its target. A simulated page load can flag blocking work through TBT.
It cannot establish field INP or a pass for real visitors.
