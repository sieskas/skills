# Agent Skills

A curated collection of ready-to-use skills for AI coding and product agents (**Antigravity**, **Claude Code**, **Cursor**, **Codex**).

> Some skills are written in French (marked 🇫🇷).

## Product, ideation & design

| Skill | Description |
|---|---|
| [`ideation-saas`](./skills/ideation-saas/SKILL.md) | Generates original, monetizable feature, acquisition, and pricing ideas for SaaS products while bypassing LLM mode collapse (*Verbalized Sampling*, *CreativeDC* Divergence/Convergence separation, Ethan Mollick's anti-cliche blacklist, frameworks from Teresa Torres, Elena Verna, Kyle Poyar, Bob Moesta, Lenny Rachitsky, and Shreyas Doshi). |
| [`prompt-design-visuel`](./skills/prompt-design-visuel/SKILL.md) | Transforms a raw idea (UI/UX, landing page, animation, 3D/WebGL scene) into a complete anti-"AI slop" prompt with anti-rework framing, art direction, Anthropic's *Generator-Evaluator* loop, quality gates, and *Visual Feedback Loop*. |
| [`figma-rapid-mockup`](./skills/figma-rapid-mockup/SKILL.md) 🇫🇷 | Studio-grade Figma mockups in record time (hackathon, product sprint, client demo), combining Mobbin references, the Figma MCP (frames, Variables, Auto Layout) and a scored review grid. |
| [`webgl-threejs-craft`](./skills/webgl-threejs-craft/SKILL.md) | Battle-tested WebGL / Three.js / GLSL guardrails derived from real Windows GPU (ANGLE/Direct3D11) bugs: anti-`NaN` Bloom squares, opaque depth sorting + `renderOrder`, UV/mipmap seam prevention, shimmer-free starfields, linear ACES Filmic color calibration, and bubble-free `BackSide` atmospheres. |

## Market study pack (know your product, your competitors and your customers)

Run them in order; each one builds on the previous one's document.

| Skill | Description |
|---|---|
| [`offer-inventory`](./skills/offer-inventory/SKILL.md) | Sourced inventory of what a company sells (modules, devices, integrations, plans, prices) by crossing its source code with its public site, plus the gaps between what the site promises and what the code does. |
| [`competitive-landscape`](./skills/competitive-landscape/SKILL.md) | Direct and indirect competitors, public prices compared as a year-1 cost per unit, feature matrix, 2x2 positioning map and three evidence-backed positioning angles. |
| [`review-mining`](./skills/review-mining/SKILL.md) | Public reviews of your product and your competitors (G2, Capterra, Amazon, app stores, Reddit...) ranked into what customers hate, what is missing and what is unsolved, real gaps separated from features customers do not find, and a fix plan. |
| [`cross-ai-check`](./skills/cross-ai-check/SKILL.md) | Second opinion from other AIs: a detailed prompt with the same inputs and none of your conclusions, then a point-by-point comparison where every divergence is verified at the source. |

## Engineering workflow

| Skill | Description |
|---|---|
| [`arch-craft`](./skills/arch-craft/SKILL.md) | Defines, enforces and audits clean architecture for AI-assisted development (Hexagonal / Clean Architecture, Modular Monolith, decoupled frontend), with boundaries encoded mechanically via ArchUnit and ESLint. |
| [`spec-tdd-feature`](./skills/spec-tdd-feature/SKILL.md) | Disciplined Spec-Driven + TDD feature delivery inspired by Kent Beck and StrongDM holdout scenarios: executable spec, failing tests first, then implementation. |
| [`project-harness-init`](./skills/project-harness-init/SKILL.md) | Initializes or audits an AI-ready context harness for any repository using Harness Engineering and Progressive Disclosure practices. |
| [`project-bible`](./skills/project-bible/SKILL.md) | Creates and maintains a project bible: a local Obsidian vault of linked notes that agents consult before answering and keep up to date, each note with its sources, a confidence level and a verification date. Ships a dependency-free command line (init, new, search, links, index, lint with a secret detector, log). |
| [`browser-demo-review`](./skills/browser-demo-review/SKILL.md) | Verifies web/fullstack features through real browser runs, visual proof-of-work demos (Showboat & Rodney pattern) and an isolated Hostile Code Review. |
| [`claude-code-bridge`](./skills/claude-code-bridge/SKILL.md) 🇫🇷 | Delegates coding tasks from Antigravity to Claude Code (headless `claude.exe` with sessions resumable in Claude Desktop, or clipboard handoff). Includes a PowerShell helper script. |
| [`fable-prompt-craft`](./skills/fable-prompt-craft/SKILL.md) 🇫🇷 | Crafts, optimizes, and audits prompts, multi-agent orchestrator briefs, autonomous loops (Ralph / Evaluator-Optimizer with circuit breakers), and `CLAUDE.md` / `SKILL.md` files calibrated for Claude Fable 5.2 (and Mythos 5.2). |

## Atelier pack (orchestrator, builders, evaluators)

One session plans and decides, coding agents build, separate evaluators grade against a frozen grid until the result clears the bar. Order for a new product: the owner names the stack, `atelier-discovery` studies the market, the category's interfaces and what reads as modern and friendly this year, `atelier-design` draws two or three directions on a design canvas, the owner picks one, five or six reference screens are drawn, then `atelier-orchestrator` builds from them. Nothing is coded before the design is chosen.

| Skill | Description |
|---|---|
| [`atelier-discovery`](./skills/atelier-discovery/SKILL.md) | The study before building: buyers and whether they would pay, how competitors gate free and paid access, the data the product stands on and who owns it, a proposal of plans and price, and a one-page decision brief. Chains the market study pack and feeds the bible and the orchestrator's intake. |
| [`atelier-design`](./skills/atelier-design/SKILL.md) | The look before the code: from the discovery brief, the personas, the visual references and the chosen stack, two or three nameable design directions for the three or four screens that carry the product, drawn on a design canvas with real data; the owner picks one, five or six reference screens are drawn from it, and the direction becomes the design spec (tokens, components, screens) every builder brief points to. |
| [`atelier-orchestrator`](./skills/atelier-orchestrator/SKILL.md) | Runs a product build as an orchestrator (Claude Fable): one batch of questions up front, one owner session per feature while building and per page while finishing, a graded loop that measures first then judges page by page, integration, report. Carries house rules for architecture, code, tests and interface quality, a machine profile that gives each builder a parallel test budget, rules that keep each session's context small and renewed on purpose, a retrospective that turns each batch's numbers into rules added or retired, one file per stack (Spring, React, Next.js, Django, Laravel PHP and Rust, ASP.NET Core; Postgres, SQLite, MongoDB with an index rule), plus recipes for a landing page, a reports feature and accounts and settings, and a final verification checklist. |
| [`atelier-builder`](./skills/atelier-builder/SKILL.md) | Coding agent (Claude Opus): one vertical slice per brief, in its own worktree and local stack, gates run fastest first, progress written on disk, nothing weakened to pass. |
| [`atelier-evaluator`](./skills/atelier-evaluator/SKILL.md) | Independent evaluators, one role per run: a scripted measurer (empty space, cut blocks, overflow, layout shift, tap targets), one judge session per page driving the running app, a consistency judge across pages, a comprehension reader, a hostile code judge and a performance check. |
| [`atelier-mobile`](./skills/atelier-mobile/SKILL.md) | The phone's own standard: which numbers are law and which are advice (touch targets of 24, 44 and 48, text and field sizes, reflow at 320 px, zoom, safe areas, thumb reach), each with its source; rules for whoever draws or builds a phone screen; a measurer script for a phone viewport; a grid with anchors for the judges, and what a desktop browser cannot test. |
| [`atelier-demo`](./skills/atelier-demo/SKILL.md) | Live demo for a decision-maker: separate demo stack, written script, and a scenario replayed in a visible browser at human speed with a narration banner and checks. |

## Replica pack (clone an app, make it your own)

| Skill | Description |
|---|---|
| [`replica-recon`](./skills/replica-recon/SKILL.md) | Reverse-engineers an app into a recon map: screens, flows, components, inferred data model and feature matrix. First step of the pack. |
| [`replica-entrepreneur`](./skills/replica-entrepreneur/SKILL.md) | Mines public user reviews of the target app and ranks pains, gaps and unsolved problems into a positioning angle. |
| [`replica-architect`](./skills/replica-architect/SKILL.md) | Plans stack, SQL schema, API routes and build order from the recon map. |
| [`replica-design`](./skills/replica-design/SKILL.md) | Rebuilds the design system as tokens and component specs, with original assets and a contrast checker. |
| [`replica-brand`](./skills/replica-brand/SKILL.md) | Names and rebrands the clone: name checks, palette, logo brief, voice guide and a sweep tool for leftovers of the original. |
| [`replica-build`](./skills/replica-build/SKILL.md) | Builds the app screen by screen as vertical slices, ticking off the feature matrix. |
| [`replica-backend`](./skills/replica-backend/SKILL.md) | Auth, migrations, access rules, Stripe payments, email, jobs and integrations, plus a security checklist. |
| [`replica-test`](./skills/replica-test/SKILL.md) | Test plan from the recon flows, Playwright E2E tests, browser click-through and structured bug reports. |
| [`replica-diff`](./skills/replica-diff/SKILL.md) | Feature parity score and colour-blind screenshot layout diff against the original. |
| [`replica-launch`](./skills/replica-launch/SKILL.md) | Landing page, pricing and store listings linted against App Store / Google Play limits and copycat rules. |
| [`replica-deploy`](./skills/replica-deploy/SKILL.md) | Preflight gate, production database, hosting, DNS, email and Stripe live on the user's own domain. |

## Game development (Godot 4 + Blender) 🇫🇷

| Skill | Description |
|---|---|
| [`game-designer-gdd`](./skills/game-designer-gdd/SKILL.md) | Game designer and keeper of a living, queryable Game Design Document. |
| [`godot-gameplay-architect`](./skills/godot-gameplay-architect/SKILL.md) | Gameplay, architecture and systems in Godot 4 (typed GDScript or C#): mechanics, scenes, state machines, `.tres` data resources. |
| [`godot-techart-juice`](./skills/godot-techart-juice/SKILL.md) | Tech art, shaders, lighting, UI/HUD and game feel ("juice") in Godot 4. |
| [`godot-qa-review`](./skills/godot-qa-review/SKILL.md) | Headless QA, smoke tests and Hostile Code Review for Godot 4 and Blender projects. |
| [`blender-asset-pipeline`](./skills/blender-asset-pipeline/SKILL.md) | Blender → Godot 4 pipeline: `bpy` scripts, blender-mcp, procedural modeling, rigging, NLA animations and glTF export. |

## Installation

### Antigravity (global)
Copy the desired skill folders into `~/.gemini/config/skills/`:
```bash
cp -r skills/ideation-saas skills/prompt-design-visuel ~/.gemini/config/skills/
```

### Claude Code / Cursor / Codex (or per-project)
Copy the folders into `.agents/skills/` (or `.claude/skills/`) at your repository root, or run:
```bash
npx skills add sieskas/skills
```
