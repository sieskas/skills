# Next.js

For a web front that must render on the server: a public site, pages that
search engines index, a first paint that must not wait for JavaScript. It
replaces `react-vite.md` for the web; the backend stays the house backend
(or Next's route handlers for a product small enough to have no separate
backend, by ADR).

## Stack

| piece | choice |
| --- | --- |
| frame | Next.js, App Router, TypeScript `strict` |
| rendering | Server Components by default; `'use client'` only on the leaves that need state or browser APIs |
| data | server-side fetch in Server Components with the generated client; TanStack Query only for client-side interactive state |
| forms and mutations | Server Actions with Zod validation, `revalidatePath` or tags |
| styling, i18n, tokens | as `react-vite.md`: Tailwind on the theme, `next-intl` with one JSON per language |
| auth | session read on the server (Auth.js or the backend's cookie); middleware refuses before rendering |
| tests | Vitest for units, Playwright against `next start` (the built app, never `next dev`) |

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

- **Protection on the server.** A page that needs a session reads it in
  the layout or `middleware.ts` and redirects; never a client-side check
  only. Server Actions re-check the session and the plan on every call: an
  action is an endpoint.
- **Entitlements in the backend**, as always. A Server Component that
  fetches with the reader's token gets what the reader may see; nothing
  filtered in the component.
- **Caching with intent.** Every `fetch` says `cache: 'no-store'` or a
  `revalidate` and a tag; the default changed between major versions, so
  nothing relies on it. Per-reader data is never cached in the data cache.
- **Static where it can be.** Public pages render at build or with ISR;
  the measurer's first-load numbers on them should be near zero
  JavaScript. `next build` output lists which route is static, dynamic or
  ISR: the list is in the round file.
- **Client components at the leaves.** A `'use client'` on a layout pulls
  the tree into the bundle. `@next/bundle-analyzer` on each round that
  touches the shell.
- **Images and fonts through `next/image` and `next/font`**: sized, so no
  layout shift; the CLS spec holds here too.
- **Ready marker, tokens, translations, layout component**: as
  `react-vite.md`.
- **Environment**: server secrets never prefixed `NEXT_PUBLIC_`; a test
  greps the client bundle for a server-only name.

## Tests

- **Vitest** for components and actions (actions called directly with a
  fake session).
- **Playwright** against the built app with `output: 'standalone'`, as each
  plan; signed-out specs on the public group check status 200 and no
  hydration error in the console.
- **Parallel budget**: Vitest and Playwright settings as `react-vite.md`.

## Gates in order

`tsc --noEmit && next lint` → `vitest run` → `next build` (fails on a type
or a route error; bundle budget checked on the manifest) → Playwright on
touched specs → full suite before grading.

## Traps that cost a round

- Hydration mismatch from dates or random values rendered on the server:
  format on the client or pass the formatted string.
- `useSearchParams` without a `Suspense` boundary: the whole page becomes
  client-rendered.
- A Server Action that returns an entity: it is serialised to the browser,
  with every field.
- Upgrading a major version: caching defaults and the `params` API change;
  one commit, full suite, release notes read.
- `next dev` numbers in a round file: they measure nothing; always
  `next build && next start`.
