# Next.js

For a web front that must render on the server: a public site, pages that
search engines index, a first paint that must not wait for JavaScript. It
replaces `react-vite.md` for the web; the backend stays the house backend
(or Next's route handlers for a product small enough to have no separate
backend, by ADR).

## Stack

| piece | choice |
| --- | --- |
| frame | Next.js 16 (16.5 in December 2026), App Router, TypeScript `strict`; `reactCompiler: true` by ADR (stable, slower builds) |
| rendering | Server Components by default; `'use client'` only on the leaves that need state or browser APIs; `params`, `searchParams`, `cookies()` and `headers()` are async |
| data | a data access layer (`import 'server-only'`) that returns minimal DTOs and is the only code reading `process.env` and the database; the generated client inside it; TanStack Query only for client-side interactive state |
| caching | Cache Components (`cacheComponents: true`, `'use cache'`, `cacheLife`, `cacheTag`); `revalidateTag(tag, 'max')` for stale-while-revalidate, `updateTag()` in a Server Action for read-your-writes, `refresh()` for uncached data |
| forms and mutations | Server Actions with Zod validation on every argument, session and resource authorization re-checked inside the action |
| styling, i18n, tokens | as `react-vite.md`: Tailwind on the theme, `next-intl` with one JSON per language |
| auth | `proxy.ts` (the former `middleware.ts`, Node runtime) does only the optimistic cookie check and redirect; the real check is `verifySession()` in the data access layer, next to the data, never in a layout |
| lint and tests | ESLint flat config with the Next plugin (`next lint` is gone in 16; `next build` does not lint); Vitest for units, Playwright against `next start` (the built app, never `next dev`) |

## Layout

```
web/
  app/
    (public)/          landing, pricing, legal: static or ISR
    (app)/             signed-in pages, dynamic, layout with the chrome
    api/               route handlers only when an ADR says the product has no backend
  features/<f>/        components, actions, tests, translations of one feature
  shared/ui, shared/api, shared/i18n   as react-vite.md
  e2e/
```

Route groups separate the public site from the application so each gets
its own layout, caching and auth rule. The feature folder rule and the
ESLint boundaries are the same as `react-vite.md`.

## Rules of the house, in Next terms

- **Protection next to the data.** The layout is the wrong place (it does
  not re-render on navigation and does not stop child segments from
  rendering); `proxy.ts` only redirects on a missing cookie. Every data
  access function calls `verifySession()` (wrapped in `cache()`), and a
  Server Action checks the session, then the authorization on the resource
  it touches (an id in an argument is an IDOR until checked), validates
  every argument, and rate-limits when it is costly. An action is an
  endpoint; closure encryption is not a protection.
- **Entitlements in the backend**, as always. The data access layer fetches
  with the reader's token and returns only what the page shows; nothing
  filtered in a component. `experimental.taint` on the objects that must
  not reach the client.
- **Caching with intent.** `fetch` is not cached by default since 15;
  caching is declared with `'use cache'` and a `cacheLife`, tagged with
  `cacheTag`. Per-reader data is never in a cached scope. The `next build`
  output says which route is static, dynamic or cached: the list goes in
  the round file.
- **Streaming.** `await cookies()` and the data access calls sit in a
  component wrapped in `<Suspense>`, so the shell does not wait for them.
- **Static where it can be.** Public pages are fully cached; the measurer's
  first-load numbers on them should be near zero JavaScript.
- **Client components at the leaves.** A `'use client'` on a layout pulls
  the tree into the bundle. `next build --analyze` (16.5) on each round
  that touches the shell.
- **Images and fonts through `next/image` and `next/font`**: sized, so no
  layout shift; the CLS spec holds here too.
- **Ready marker, tokens, translations, layout component**: as
  `react-vite.md`.
- **Environment**: server secrets never prefixed `NEXT_PUBLIC_`; a test
  greps the client bundle for a server-only name. Self-hosted on several
  instances: `NEXT_SERVER_ACTIONS_ENCRYPTION_KEY` fixed, and
  `serverActions.allowedOrigins` behind a proxy.
- **Headers and images**: CSP with a nonce from `proxy.ts`,
  `images.remotePatterns` (not `domains`), `default.js` in every parallel
  route slot.
- **Security releases** are frequent: follow them, `next upgrade --ci`
  when a codemod exists, one commit, full suite.

## Tests

- **Vitest** for components and actions (actions called directly with a
  fake session).
- **Playwright** against the built app with `output: 'standalone'`, as each
  plan; signed-out specs on the public group check status 200 and no
  hydration error in the console.
- **Guarded calls from route handlers and server actions**: `opossum`
  (10.x, nodeshift) with a fallback, or `cockatiel` (`halfOpenAfter` is
  mandatory); the state lives in the process memory, so it is per instance
  and useless on serverless, where the upstream's own backend must carry
  the breaker. The browser rule of `react-vite.md` applies to the client.
- **Integration in Gherkin**, **MSW** and the front load rule as
  `react-vite.md`; route handlers and server-rendered pages that carry an
  API are load-tested with k6 at protocol level against staging.
- **Parallel budget**: Vitest and Playwright settings as `react-vite.md`.

## Gates in order

`tsc --noEmit && eslint .` → `vitest run` → `next build` (fails on a type
or a route error; bundle budget checked on the manifest) → Playwright on
touched specs → full suite before grading.

## Traps that cost a round

- Hydration mismatch from dates or random values rendered on the server:
  format on the client or pass the formatted string.
- `useSearchParams` without a `Suspense` boundary: the whole page becomes
  client-rendered.
- A Server Action that returns an entity: it is serialised to the browser,
  with every field.
- A session check in a layout, believed to protect the pages below it.
- Upgrading a major version: caching model, `middleware` to `proxy`, async
  request APIs change; one commit, full suite, release notes read.
- `next dev` numbers in a round file: they measure nothing; always
  `next build && next start`.
