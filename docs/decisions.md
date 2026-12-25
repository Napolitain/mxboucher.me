# Decisions

What the user decided for this project, and why. [AGENTS.md](../AGENTS.md#project-records-policy)
says when to add a row and when to ask the user first.

| ID    | Date       | What                                                                                                                       | Why                                                                                                                                                                          | Confidence            |
| ----- | ---------- | -------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------- |
| D-001 | 2026-12-25 | Pre-push hooks and CI fail below 80% test coverage                                                                         | Catch untested code and guard agent-written code                                                                                                                             | `high`                |
| D-002 | 2026-12-25 | Checks are prek hooks with every available autofix; CI runs the same hooks                                                 | Fast feedback, one definition of the checks, no manual cleanup; prek is fast and simple                                                                                      | `high`                |
| D-003 | 2026-12-25 | Use the latest stable compatible languages, tools and dependencies                                                         | Modern features, security and other fixes, performance, and no upgrade debt                                                                                                  | `high`                |
| D-004 | 2026-12-25 | Usually prefer low-level, or low-level enough, APIs. Ask the user again at the start of each project                       | Low-level APIs are usually more powerful and flexible                                                                                                                        | `high`                |
| D-005 | 2026-12-25 | Use property tests where they fit. Run mutation testing sometimes, not on every push (no mutation tool is set up here yet) | Coverage can be inflated with worthless tests; mutation testing keeps unit tests in check, and generated inputs find unexpected cases. The right mix depends on the use case | `high`                |
| D-006 | 2026-12-25 | Commit automatically at checkpoints, with Conventional Commits and What, Why, How and Result                               | Audit trail, easy review and undo, and context for agents: `git blame` should show why a change was made and its impact                                                      | `high`                |
| D-007 | 2026-12-25 | Prefer tools installed on the system; the Nix shell is optional                                                            | The flake gives reproducible tools, but system tools are preferred when possible                                                                                             | `medium`              |
| D-008 | 2026-12-25 | Keep decisions, architecture and security records in `docs/`, with animated diagrams                                       | Easy for people and agents to understand, keeps security visible, and missing information leads to a question instead of a guess                                             | `medium`              |
| D-010 | 2026-12-25 | Limit function complexity (cyclomatic 10, cognitive 15); refactor instead of suppressing                                   | Readable code, and a guard on agent-written code                                                                                                                             | `high`                |
| D-011 | 2026-12-25 | Astro, Tailwind CSS and plain TypeScript; no UI framework by default. Replaces the template's Svelte                       | Lean and extremely fast, without removing "any creativity possibility or power". The user left the choice to the agent: "its your call"                                      | Not stated            |
| D-012 | 2026-12-25 | Any visual technique must be possible: SVG, Canvas 2D, WebGL, Three.js, video                                              | The site must be able to change component by component and show anything in rich, varied forms                                                                               | Not stated            |
| D-013 | 2026-12-25 | Lighthouse at or near 100                                                                                                  | "Extremely fast technologies, super lean"                                                                                                                                    | Not stated            |
| D-014 | 2026-12-25 | Public contact details are email, LinkedIn and GitHub only                                                                 | The site is public: "make sure to avoid PII"                                                                                                                                 | `high`                |
| D-015 | 2026-12-25 | Experience comes from the backend resume                                                                                   | Reason not given                                                                                                                                                             | Not stated            |
| D-016 | 2026-12-25 | Work for employers is described in general wording, and the user approves the text                                         | Usual care with work done for an employer                                                                                                                                    | Not stated            |
| D-017 | 2026-12-25 | The site first convinces hiring teams                                                                                      | Reason not given                                                                                                                                                             | Not stated            |
| D-018 | 2026-12-25 | The headline is about performance, and the site shows work in many fields                                                  | Performance is useful in many fields, such as compression, AI, backend, DevOps and graphics; all of the user's range must be clear                                           | Not stated            |
| D-019 | 2026-12-25 | Precision lab is the default look and Cinematic dark the alternative. Keep every direction in `docs/`                      | A look is hard to choose from words. Build first, then compare and change                                                                                                    | `low`: "decide later" |
| D-020 | 2026-12-25 | Show realdetail, codec-bench and twoptimizer first, each with a summary, a visual and a link; more projects may follow     | Reason not given                                                                                                                                                             | Not stated            |
| D-021 | 2026-12-25 | Host on Cloudflare Workers, with projects on subdomains such as codec-bench.mxboucher.me                                   | The same way realdetail is hosted                                                                                                                                            | Not stated            |

D-001 to D-010 come from the template and apply until the user changes them. D-009 was its choice of
Svelte, which D-011 replaces. "Not stated" means that the user gave no confidence; ask before
building something on it that would be hard to undo.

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
