# Interface rules, and the part that makes people stop

The product is held to the standard of the tools its buyer already pays
for. These rules feed every screen brief and every grid.

## How a page uses the height of the window

Two kinds of page, two rules. Mixing them up costs rounds.

**Application and data pages read in natural flow.**

- The first screen is a complete composition: the title block and the main
  block, nothing important cut by the bottom edge at 1440×900.
- After that, sections keep their natural height. No section is stretched
  or padded to fill a window.
- Page Down, Page Up and Space stop at the start of each section, under the
  sticky header; in-page links land on a section title.
- A tall block beside a shorter one (a list beside a map) takes the height
  of its neighbour and scrolls inside, with everything reachable by
  keyboard.
- Content that cannot fit (a long table, a legal text) starts cleanly and
  hides nothing behind an inner scroll unless reading gains from it.
- Nothing is laid out again after the first paint: no script that moves
  sections once the page is visible.

**Only the landing page is a sequence of full screens** (see
`recipes/landing-page.md`). Blocks of data are usually 0.5 to 0.9 of a
screen tall: forcing one per screen without cutting any leaves a third to a
half of each screen empty, and no amount of layout work fixes it.

If a page cannot show its main block on the first screen because of how
much it holds, that is a content decision for the owner: remove, move or
accept.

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
  on hover. 44 px is WCAG 2.2's enhanced level (2.5.5); 24 px with spacing
  is the legal minimum (2.5.8), so anything under 24 px is a defect of
  severity 3, not a matter of finish.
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
