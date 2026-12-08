# React with Vite

The default web front, for an application whose pages are behind a
sign-in and whose API is the house backend. For pages that must render on
the server (a public site, search engines, first paint on slow phones) see
`nextjs.md`.

## Stack

| piece | choice |
| --- | --- |
| language | TypeScript `strict`, no `any` in application code; React 19.2 or newer (19.2.3 at least, a security fix) |
| build | Vite 8 (Rolldown); one route table with `lazy()` imports; React Compiler on (`@vitejs/plugin-react` 6 with the compiler preset), so no manual `useMemo`/`useCallback` by default and `eslint-plugin-react-hooks` `recommended-latest` |
| routing | React Router 8 in data mode (imports from `react-router`, ESM only) or TanStack Router 1; the route loader calls `queryClient.ensureQueryData` and the page uses `useSuspenseQuery` with a Suspense and an error boundary per route, so no request waterfall |
| server state | TanStack Query 5, one client, keys per resource and reader |
| forms and mutations | React Hook Form with Zod schemas shared with the generated types; `useActionState` and `useOptimistic` for mutations |
| styling | Tailwind 4 configured in CSS (`@theme`, `@source`; a JS config only through an explicit `@config`), tokens as CSS variables; components from one library (shadcn/ui or the house's) |
| i18n | react-i18next, one JSON per language, keys namespaced per feature |
| API client | generated from the backend's `openapi.json` (openapi-typescript or Orval); never edited |
| lint and tests | ESLint 10 (flat config only, `eslint.config.js`); Vitest 4 and Testing Library for units, Vitest Browser Mode (`@vitest/browser-playwright`) for components that depend on layout or focus; Playwright for end-to-end; ESLint boundaries for the architecture |

## Layout

```
web/
  src/
    app/            router, providers, layout component (header, footer, page container)
    features/<f>/   components, hooks, api calls, tests and translations of one feature
    shared/ui/      design-system components, no business
    shared/api/     generated client, query client, auth interceptor
    shared/i18n/    setup, terminology file
  e2e/              Playwright specs, one sign-in helper by plan name
  scripts/          routes.json for the measurer, bundle budget check
```

A feature imports from `shared/` and from itself, never from another
feature; ESLint `import/no-restricted-paths` (or `eslint-plugin-boundaries`)
enforces it. A page is one file in the route table that composes the
feature's components.

## Rules of the house, in React terms

- **Generated client.** After a backend change: regenerate, then fix the
  compile errors; the types are the contract. No `fetch` outside
  `shared/api`.
- **Lazy routes, measured first load.** The route table imports every page
  with `lazy()`. `vite build` writes the manifest; a script fails the build
  when the entry chunk and its CSS exceed the ceiling in `CLAUDE.md`
  (Vite 8's devtools or a Rolldown-compatible analyzer to find what grew).
- **Reserved slots.** Anything that loads after the page (assistant,
  notification bell, charts) has a container with its final size, so the
  layout does not shift; a Playwright spec asserts CLS under 0.1 per page.
- **Server state only in the query cache**, keyed `[resource, params,
  readerId]`; `queryClient.clear()` on sign-in and sign-out. UI state in
  components or one small store (Zustand) when it crosses pages; never the
  server's data copied into a store.
- **Every string is a key.** `t('reports.title')`; a test loads every
  language file and fails on a missing or extra key. Product words come from
  the terminology file; a lint rule flags literal JSX text.
- **Design tokens.** Tailwind reads the theme declared in CSS (`@theme`);
  no hex, no arbitrary px in components: `eslint-plugin-tailwindcss` (its
  v4 branch, `settings.tailwindcss.cssConfigPath` pointing at the CSS file)
  with `no-arbitrary-value` enabled explicitly, it is not in `recommended`.
- **Nothing secret in the bundle.** Every `VITE_*` variable ships to the
  browser. The session lives in an `HttpOnly`, `SameSite` cookie, never in
  `localStorage`; CSP and security headers are set by the static server.
- **One layout owns the chrome.** Pages render inside it and never
  re-create the header, the container width or the page title block.
- **Accessibility is a gate**: labels on every control, focus order,
  `axe-core` in the Playwright smoke of each page with zero serious
  violations.
- **Ready marker.** The root element gets `data-app-ready` once the shell
  and the current page's first query have settled; tests and the measurer
  wait for it, never for a delay.

## Tests

- **Vitest** on hooks and components with Testing Library, queries mocked
  at the network edge (MSW), not by mocking hooks.
- **Playwright** for what a reader sees: one spec per page's main task, as
  each plan, at desktop and phone; one sign-in helper that takes the plan's
  name and reuses storage state per worker.
- **Integration in Gherkin**: `playwright-bdd` generates Playwright specs
  from the `.feature` files (fixtures, parallelism and traces kept); plain
  Cucumber.js needs Playwright wired by hand.
- **No circuit breaker in the browser**: its state would live per tab,
  blind to the upstream. The client does `AbortSignal.timeout()`, one or
  two retries with backoff on GET only (TanStack Query `retry`,
  `retryDelay`), and a degraded view ("data from hh:mm") when the server
  answers stale. The breaker belongs to the backend or the BFF.
- **External HTTP** in the browser and in Node: MSW (`setupWorker` /
  `setupServer`), a real interception at the network edge; never a mocked
  fetch wrapper.
- **Load**: none on the front itself. k6's browser module measures a few
  journeys (Web Vitals) on staging, it does not generate load.
- **Architecture** by ESLint boundaries and `tsc --noEmit`.
- **Parallel budget** (`test-speed.md`): `vitest.config.ts` `pool:
  'threads'`, `maxWorkers: Number(process.env.ATELIER_VITEST_WORKERS ?? 1)`,
  `isolate: true`; `playwright.config.ts` `fullyParallel: true`, `workers:
  Number(process.env.ATELIER_PLAYWRIGHT_WORKERS ?? 1)`, `retries: 0`
  locally. Specs that write use the numbered account of their worker
  (`pro${workerIndex + 1}`).

## Gates in order

`tsc --noEmit && eslint .` → `vitest run` → `vite build` with the bundle
check → `playwright test` on the specs the diff touches → full suite before
grading.

## Traps that cost a round

- `useEffect` fetching: it bypasses the query cache and runs twice in dev.
- A `key` on an index: lists reorder and inputs lose their state.
- Barrel files (`index.ts` re-exporting a feature) defeat tree shaking and
  pull a whole feature into the first load.
- A date formatted without the reader's locale and time zone; use `Intl`
  through one helper.
- Tailwind classes built by string concatenation: source detection never
  sees them, so they are not generated (`@source inline()` for a real
  dynamic list).
- `useMemo` and `useCallback` sprinkled by habit with the compiler on:
  noise, and the lint rules of the compiler flag what it cannot optimise.
- Testing implementation (`state`, a hook's internals) instead of what the
  reader sees; such tests break on every refactor and catch nothing.
