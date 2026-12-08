# Interface rules, and the part that makes people stop

The product is held to the standard of the tools its buyer already pays
for. These rules feed every screen brief and every grid.

## A page is a sequence of screens

- A *screen* is the window height minus the sticky header. A *section* is a
  first-level block of the page.
- The first screen is a complete composition: title block and main block,
  nothing cut by the bottom edge.
- Each following section starts at the top of a screen, under the header,
  aligned to the top, not centred. Page Down, Space and in-page links land
  on a section title.
- Content that cannot fit (a long table, a legal text) keeps its natural
  height, starts cleanly, and hides nothing behind an inner scroll unless
  reading gains from it.
- No screen is more than about 35 % empty at 1440×900. A dark title block is
  no taller than its content needs.
- If a section cannot fit in one screen because of how much it holds, that
  is a content decision for the owner: remove, move or accept.

## First screen: what a first-time reader can take

- Four information blocks or fewer, one primary action, eight figures or
  fewer.
- The page states its one question and answers it on the first screen.
- A concept is explained once, in plain words, next to its first use.
- Adding a block removes or moves another one. Every round that adds says
  what it took away.

## Visual craft

- **Hierarchy.** Squint: the most important thing stands out, then the
  second.
- **Spacing.** One rhythm from the scale; related things close, unrelated
  apart.
- **Type.** A small scale; comfortable line length; numbers aligned and
  tabular.
- **Colour.** Text at 4.5:1, large text and interface parts at 3:1; meaning
  never carried by colour alone.
- **Consistency.** The same thing looks and behaves the same everywhere,
  including empty, loading and error states.

## Responsive

- Nothing clipped or overlapping, no sideways scroll of the page, at any
  width from 390 to 2560.
- The phone gets the same information and actions as the desktop,
  reorganised, not removed.
- Tap targets of 44 px, body text of 16 px on phone, nothing that only works
  on hover.
- The header is one line. What does not fit goes under "More"; the account
  lives in one menu.

## Ergonomics and feedback

- The main task of a page takes three actions or fewer; the next step is
  always visible; the address bar follows the state and Back is coherent.
- Every action answers within about 100 ms: pressed state, loader, skeleton.
- Loading, empty and error states are designed. Never a blank area, never a
  layout jump: reserve the space of what arrives late.
- Forms keep what was typed. A destructive action asks once.
- Hover, focus and pressed states on every control; focus visible with the
  keyboard; every control has an accessible name that says what it acts on.

## Plans and locked features

- A page shows only what the reader's plan has. Nothing blurred, no overlay.
- A locked capability is a plan badge on its control. Selecting it opens one
  notice: the benefit, the plan, one action, a way out. No dead control.
- A paying account sees no price and no upsell.
- The first impression of an anonymous visitor is complete and real.

## Motion

- 150 to 400 ms, with a purpose: show a change, guide the eye, link cause
  and effect.
- Never blocks input, never shifts layout, never shows a value the reader is
  not entitled to, never loops forever.
- Off under `prefers-reduced-motion`, leaving a complete static page.

## Wow

On arrival, one thing makes the visitor stop. Name it in the brief, and the
judge must be able to name it without being told:

- a figure that means something to this reader, stated in their words;
- data that animates into place when it loads or when a filter changes;
- a chart or a map that invites touching, and answers when touched;
- an assistant that takes the reader to the answer instead of describing it;
- a document (a report, an export) that looks finished enough to forward.

One moment per page is enough. A page where everything moves has none.

## Sources

Nielsen Norman Group heuristics and severity ratings; Stephen Few on
dashboards; Refactoring UI for hierarchy, spacing, type and contrast; WCAG
2.2 for contrast, target size and motion; Core Web Vitals for layout shift.
