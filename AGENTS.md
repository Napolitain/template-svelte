# Svelte Template Instructions

This policy applies to this repository and to projects created from this template.
Keep these instructions aligned with the README, hooks, build configuration and CI.

## Vocabulary

In every reply, teach the user the standard terminology and domain-specific
vocabulary relevant to the task. When the user describes something informally,
give its accepted name so they can look it up and discuss it. At first use,
expand abbreviations and explain each term in plain language using the current
work as context. Distinguish project-specific names from widely used terms.

## Working Policy

Read `README.md`, the relevant source, build configuration, hooks and CI before
editing. Inspect the branch and worktree; preserve unrelated user changes and
keep the work focused on the requested outcome. Finish implementation,
verification and documentation together.

Prefer small, clear changes that fit the existing design. Keep entry points thin,
put reusable behavior in testable modules, and refactor excessive complexity
instead of suppressing checks. Do not weaken warnings, type checks, safety rules,
coverage thresholds or tests to make a change pass. Review every autofix,
especially fixes that can change behavior.

Use the latest stable compatible languages, runtimes, tools and dependencies when
selecting or upgrading them. Verify choices against current primary sources and
document compatibility constraints. Respect the existing pinned environment for
routine work; keep dependency upgrades intentional and include the relevant lock
files. Clarify consequential library choices or missing constraints with the user
before adopting them.

Usually prefer lower-level APIs, or ones low-level enough for the task: they tend to
be more powerful and flexible. At the start of each project, ask the user which level
of abstraction they want.

## Visual Quality Policy

At the start of UI work, ask the user what the experience should look and feel like,
how much motion and interaction they want, and whether graphics should fill a region
or the whole viewport. Revisit this when a new visual direction would help. Offer a
concrete idea tied to the task. Use preferences the user has already given.

Pick an art direction that fits the audience and task. Use visual hierarchy to
make the primary action clear. Consider design tokens (named colors, spacing and
type sizes), fluid typography and microinteractions that confirm user actions.
Choose a style for the project. The postcard is just an example.

You can use SVG, CSS, the Web Animations API, Canvas 2D, WebGL 2, WebGPU and
full-screen canvas rendering whenever useful. Consider Web Workers, OffscreenCanvas
or WebAssembly when profiling justifies them. See the [graphics guide](README.md#graphics).
Use progressive enhancement so core tasks still work without advanced effects.
Rich interactive graphics can be the main interface. Discuss important library
choices with the user.

Keep text and controls accessible, including keyboard and touch interaction. Offer
a still or usable fallback and respect reduced motion. For continuous animation,
provide a pause control, stop drawing when hidden or off screen, and release
listeners, frame callbacks, workers and GPU resources on teardown. Check the
result on a phone and a desktop, including resize and unavailable graphics APIs.

Before signing off on UI changes, open the built page and inspect actual
screenshots at phone, tablet, desktop and ultrawide sizes. Check composition,
type, spacing, contrast, clipping and long text. Exercise applicable empty,
loading, error, hover and keyboard focus states. Try zoom and touch, watch
motion in the running page and verify the reduced-motion experience. Fix issues
and recheck. Report what you inspected and any limits of emulation.

Visual review is required. The [screenshot comparison](README.md#visual-review)
is optional and local. Inspect differences before intentionally updating
reference images. Never replace a reference just to clear a failing comparison.

## Browser Security Policy

Keep the page's access to user data, storage, devices and network services as
small as the feature allows. Request device permissions only when needed and
keep the interface usable if access is denied. Review third-party scripts as
code that can read the page. Loading a module later gives it no isolation.

Use Svelte text interpolation for untrusted values. Avoid `{@html}` for
untrusted input. This starter ships without a Content Security Policy (CSP).
When deploying, review which sources the site needs and configure a restrictive
CSP response header at the host. Test allowed and blocked behavior there.

Keep secrets out of client code, public assets and `VITE_` variables. Review
build tools separately because they run with developer or build runner access.
Document new data flows, permissions and remaining risks in `docs/security.html`.

## Project Records Policy

The project's records live in `docs/`. Read them before planning a change and
update them in the same commit as the work they describe.

- [docs/decisions.md](docs/decisions.md): what the user decided, why, and how firmly.
- [docs/architecture.html](docs/architecture.html): the system design, with animated
  diagrams of the full flow and of specific parts.
- [docs/security.html](docs/security.html): trust boundaries, protections, known gaps
  and open questions. Refer to decisions by ID.

Record every decision the user makes about scope, behavior, design, dependencies,
security or process, including changes of mind and rejected alternatives. Skip
routine instructions that do not constrain later work. Do not record your own
choices as the user's; propose them and record them once the user agrees.

Every decision needs What, Why and Confidence: `high` (must), `medium` (try that) or
`low` (we may change). Whenever any of these is missing, ambiguous or in conflict
with an earlier decision, ask the user for it. Never guess a reason or a confidence.
Group the questions and offer likely answers to choose from. Add the row once the
answers are complete, and do not build work on an unsettled decision that would be
hard to undo. When the user changes a decision, edit its row and date, and update
whatever refers to it.

Update the architecture page when components, data flows, interfaces or the delivery
pipeline change. Update the security page when inputs, secrets, dependencies,
permissions, authentication or exposure change. Diagrams are JSON inside each page;
`docs/assets/diagram.js` documents the format and lists data mistakes on the page.
Open a changed page in a browser and check every flow. Describe only what exists and
mark plans as planned. Never put secrets or exploitable details in these files.

## Verification Policy

Use the repository's existing build, lint and test commands. Add meaningful
regression tests for bug fixes and cover new behavior, boundaries and failure
paths. Prefer observable behavior over tests that duplicate implementation.
Use fast-check for property tests when a rule should hold across many inputs.
StrykerJS is an optional tool for mutation testing with Vitest. This starter
leaves it uninstalled and keeps it out of hooks and continuous integration.

Run focused checks while iterating. Before committing code, run both hook stages
from this template. The pre-push checks build the production site and run browser
tests against it. Review autofixes and rerun affected checks after the final edit.

For documentation-only changes, verify commands and paths against the actual
configuration, check formatting and links, and run hooks on the changed files.
Hooks configured to always run still apply. Do not add artificial tests or run
unrelated builds merely to validate prose. Changes to executable examples,
configuration or build instructions may require the corresponding commands.

All required checks must pass before committing. If a required check cannot run,
report the blocker and leave the affected work uncommitted unless the user
explicitly accepts that verification gap. Record exact commands, results and
limitations; distinguish static review, local tests, builds, CI and runtime proof.
Never report an unrun check as passing.

## Rendering Performance Policy

At project start, ask which devices, displays, networks and interactions matter
and whether to set [performance budgets](README.md#rendering-budgets) for script
and image size, memory, startup, input response and sustained motion. Agree on
targets per project and device. Record the workload and how to measure it.
60 and 120 frames per second are examples, never universal requirements.

Reserve space for media and aim for zero unexpected layout shifts. Check frame
pacing (consistency of frame intervals) during interaction. Budget time for input,
layout, painting and compositing. If a device struggles, try adaptive quality,
such as reducing pixel density or particle count. Keep text and controls sharp.
Avoid idle redraws. Check paused, off-screen and hidden scenes.

Use `pnpm measure` for optional local diagnostics of the postcard. Confirm
animation quality on target hardware. Headless measurements alone cannot prove
smooth delivery to a display. Keep numeric budgets out of required checks
unless the user requests enforcement.

## Performance Policy

Aim for 100/100 in all four selected Lighthouse categories on mobile and desktop. Run
`pnpm lighthouse` and `pnpm lighthouse --desktop` when assessing performance.
Report the three runs and median for Performance, Accessibility, Best Practices
and Search Engine Optimization (SEO). These are design targets. Keep the audit
separate from push checks and continuous integration.

Use the [metric guide](README.md#web-performance) to interpret First Contentful
Paint, Speed Index, Largest Contentful Paint, Total Blocking Time and Cumulative
Layout Shift. Check real visitors' Core Web Vitals separately when data exists.
A navigation audit cannot measure Interaction to Next Paint for real users.

Measure real user journeys on the production build. Before optimizing, define
the page, device, data, baseline and success metric. Profile loading, typing,
scrolling and animation in browser developer tools to find the bottleneck.
Check the cost of scripts, images, fonts and third-party requests. For graphics,
measure frame time, memory use and idle work when the scene is out of view.

Compare repeated runs under the same browser, device, cache and network
conditions. Run performance tests serially. Report the commands, variation,
tradeoffs and regressions. Keep the baseline when differences are within noise.
Check that changes preserve visual quality, accessibility and interaction.

## Commit Message Policy

Create git commits automatically as work reaches coherent checkpoints unless the
user explicitly asks not to commit, the worktree contains user-owned changes that
cannot be safely separated, or verification has not reached a reasonable commit
point. Keep commits as granular as practical: one commit per independently
reviewable feature, fix, test, documentation update, refactor, performance change,
build change, CI change, chore or revert. Do not mix unrelated concerns to reduce
commit count, or split a behavior change from the tests, documentation and
generated artifacts needed to understand and verify it. Every commit must pass
the required checks and tests described above before it is made.

Every commit must use a Conventional Commits subject and a highly descriptive
body. Use the type matching the change: `feat`, `fix`, `test`, `docs`,
`refactor`, `perf`, `build`, `ci`, `chore` or `revert`. The body is mandatory:
commit descriptions are the durable audit trail and are used for internal logging.

Every commit body and pull request description must use the following four
labels exactly as written, in this order. Start each section on a new line and
fill it with details specific to the change.

```text
What: Describe what changed in this commit or pull request.

Why: Explain the problem or need that motivated the change.

How: Explain how the change was implemented.

Result: State the observed outcome. Include before-and-after behavior or
verification results where relevant, and identify anything still unverified.
```

Use specific evidence such as affected options, issue numbers and generated files.
Avoid vague subjects such as `fix`, `update` or `changes`, bodies that merely
repeat the subject, and unsupported verification claims. A future reader must be
able to understand the task, motivation and implementation from the commit alone.

## Build and Test Commands

Run commands from this repository's root. Use the Node and pnpm versions declared
in `.node-version` and `package.json`. The optional
`nix develop --command "$SHELL"` environment supplies Chromium on Linux; see the
README before downloading browsers or installing system dependencies.

```sh
pnpm install --frozen-lockfile
prek run -a
prek run -a --hook-stage pre-push
```

Hooks always run: the pre-commit stage fixes ESLint/Prettier issues and checks
Svelte/TypeScript; pre-push checks types, unit coverage, production build and
Playwright browser tests. `pnpm verify` is the full non-autofixing alternative.
Use `pnpm test` for focused unit tests. Run `pnpm build` before invoking
`pnpm test:browser` directly. Chromium and automated accessibility checks with
axe are required. The optional local `pnpm test:engines` also exercises Firefox,
WebKit and the device scenarios in `tests/devices/`. See the [setup](README.md#browser-coverage).

Keep reusable logic in `src/lib/`, unit/property tests in `tests/unit/` and
browser scenarios in `tests/browser/`. Preserve strict types, accessibility
checks, complexity limits (10 cyclomatic, 15 cognitive) and the 80% per-metric
coverage gates for library TypeScript. Unit coverage does not establish UI
correctness; exercise changed user flows in the browser.
