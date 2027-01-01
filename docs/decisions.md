# Decisions

What the user decided for this project, and why. [AGENTS.md](../AGENTS.md#project-records-policy)
says when to add a row and when to ask the user first.

| ID    | Date       | What                                                                                                                                         | Why                                                                                                                                                                          | Confidence |
| ----- | ---------- | -------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- |
| D-001 | 2026-12-25 | Pre-push hooks and CI fail below 80% test coverage                                                                                           | Catch untested code and guard agent-written code                                                                                                                             | `high`     |
| D-002 | 2026-12-25 | Checks are prek hooks with every available autofix; CI runs the same hooks                                                                   | Fast feedback, one definition of the checks, no manual cleanup; prek is fast and simple                                                                                      | `high`     |
| D-003 | 2026-12-25 | Use the latest stable compatible languages, tools and dependencies                                                                           | Modern features, security and other fixes, performance, and no upgrade debt                                                                                                  | `high`     |
| D-004 | 2026-12-25 | Usually prefer low-level, or low-level enough, APIs. Ask the user again at the start of each project                                         | Low-level APIs are usually more powerful and flexible                                                                                                                        | `high`     |
| D-005 | 2027-01-01 | Use property tests where they fit. Document StrykerJS for occasional mutation testing. Leave it optional and unconfigured.                   | Coverage can be inflated with worthless tests; mutation testing keeps unit tests in check, and generated inputs find unexpected cases. The right mix depends on the use case | `high`     |
| D-006 | 2026-12-25 | Commit automatically at checkpoints, with Conventional Commits and What, Why, How and Result                                                 | Audit trail, easy review and undo, and context for agents: `git blame` should show why a change was made and its impact                                                      | `high`     |
| D-007 | 2026-12-25 | Prefer tools installed on the system; the Nix shell is optional                                                                              | The flake gives reproducible tools, but system tools are preferred when possible                                                                                             | `medium`   |
| D-008 | 2026-12-25 | Keep decisions, architecture and security records in `docs/`, with animated diagrams                                                         | Easy for people and agents to understand, keeps security visible, and missing information leads to a question instead of a guess                                             | `medium`   |
| D-009 | 2026-12-25 | Svelte 5 with TypeScript, Vite, Tailwind CSS and pnpm                                                                                        | Small, fast output, little boilerplate, and quick installs and builds                                                                                                        | `high`     |
| D-010 | 2026-12-25 | Limit function complexity (cyclomatic 10, cognitive 15); refactor instead of suppressing                                                     | Readable code, and a guard on agent-written code                                                                                                                             | `high`     |
| D-011 | 2026-12-27 | Minimize browser permissions and data access by default. Keep restrictions easy for developers to change or remove.                          | Limit what a compromised dependency can do while keeping application design flexible.                                                                                        | `high`     |
| D-015 | 2026-12-29 | Ask the user about visual direction, motion and scale. Use SVG, animation, Canvas 2D, WebGL or full-screen canvas rendering whenever useful. | Preserve creative freedom and the power to build rich interfaces.                                                                                                            | `high`     |
| D-016 | 2026-12-29 | Try a static SVG with a small Canvas 2D animation and document when to use WebGL 2.                                                          | Keep the example small and usable as a still image while showing how to add motion.                                                                                          | `medium`   |
| D-017 | 2026-12-29 | Always explain the standard and domain-specific vocabulary relevant to the work.                                                             | Learn the accepted terms so I can search for them, discuss the work and understand it.                                                                                       | `high`     |
| D-018 | 2026-12-29 | Use separate test ports for different projects.                                                                                              | Avoid collisions and make sure browser checks exercise the intended project.                                                                                                 | `high`     |
| D-019 | 2026-12-29 | Target 100/100 in all four Lighthouse categories. Provide an optional `pnpm lighthouse` audit and document its metrics.                      | Keep rich interfaces fast and usable. Variation between runs should not block pushes.                                                                                        | `high`     |
| D-020 | 2026-12-29 | Require Chromium and accessibility checks. Keep extra engines, screenshot comparisons and measurements optional and local.                   | Keep rich interfaces usable without requiring extra browser downloads or consistent rendering hardware for every push.                                                       | `high`     |
| D-021 | 2026-12-29 | Require visual and accessibility review across screen sizes and states. Support rich rendering without prescribing a style or library.       | Give projects creative freedom while keeping rich interfaces usable.                                                                                                         | `high`     |
| D-022 | 2026-12-29 | Ask about performance budgets at project start. Set frame rate and resource targets per project and device.                                  | Keep rich interactions responsive on the devices people actually use.                                                                                                        | `high`     |

These first rows come from the template. They apply to projects created from it until
the user changes them. D-012 through D-014 were inherited in error and are retired.

## Columns

- **ID**: `D-001`, `D-002` and so on. Never reuse one; other documents refer to it.
- **Date**: when the user made or last changed the decision, as `YYYY-MM-DD`.
- **What**: the choice, specific enough to check whether the project follows it.
- **Why**: the user's reason, including constraints and rejected alternatives.
- **Confidence**: how firmly the user holds the choice.

| Confidence | Meaning       | What an agent may do                                         |
| ---------- | ------------- | ------------------------------------------------------------ |
| `high`     | Must          | Follow it. Ask before doing anything that conflicts with it. |
| `medium`   | Try that      | Follow it. Suggest a change if evidence points elsewhere.    |
| `low`      | We may change | Follow it, but keep it cheap to replace.                     |

When the user changes a decision, edit its row and date; Git keeps the earlier version.
