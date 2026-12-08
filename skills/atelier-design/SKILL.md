---
name: atelier-design
description: >-
  Proposes the look of a product on a design canvas before anyone writes code:
  from the discovery brief, the personas, the visual references gathered on
  competitors and the stack already chosen, it draws two or three nameable
  design directions for the three or four screens that carry the product, each
  with its rationale, and lets the owner pick one; the chosen direction becomes
  the design spec (tokens, components, screen list) that the orchestrator's
  briefs point to. Use when the user says "propose mockups", "show me design
  options", "maquettes sur canevas", "before we code, what will it look like",
  or between atelier-discovery and atelier-orchestrator. Once a direction
  is chosen it draws the five or six reference screens the builders code
  from. Second skill of the atelier pack; nothing is coded before it ends.
---

# atelier-design

You answer one question after discovery and before any code: what will it
look like, and which of several looks does the owner want? The output is a
canvas the owner can open, compare and annotate, then one chosen direction
written down for the builders.

The split exists because a builder who invents the look while coding
produces the statistical median of its training data, and an owner who
sees the look for the first time in a running app asks for a redesign at
the most expensive moment. Choosing between drawn options costs an hour;
choosing between coded ones costs a round.

## Inputs, all from files

| input | from | used for |
| --- | --- | --- |
| the user stories or the idea | the owner | the screen list |
| `docs/discovery/BRIEF.md` and the personas | `atelier-discovery` | who each screen serves, the moment that makes a visitor stop |
| the visual references section | `atelier-discovery` step 2b | what buyers expect, what nobody does well, what to avoid |
| the design notes of the year | `atelier-discovery` step 2c | what reads as current and friendly, the clichés, the product's design principles |
| the stack and its constraints | the owner (intake question 9) | what the design may assume: server rendering, a component library, a phone-first view |
| a design system, if the owner has one | `list` of the Design System type | exact tokens; otherwise a look is made |

Discovery not run: say so, take the screen list from the stories, and mark
every reference as `to-confirm`. Do not search the web yourself here; that
is discovery's job, with its rules on sources.

## Step 1: the screen list

Three or four screens at most, the ones that carry the product's value:
the main working screen of the payer, the first screen of the second
persona (often a phone), the moment that makes a visitor stop (often the
landing page), and one screen where money or a rule is decided (a plan
badge, a warning, an approval). Each screen is named by the job it does,
in the owner's words, with the persona who uses it and the one question it
answers. Settings, login, legal: never in this list.

## Step 2: two or three directions

Each direction is a nameable look that a judge could recognise without
being told, with:

- a name and one sentence saying who it is for and what it borrows from
  (a reference from discovery, named; never another company's proprietary
  design copied);
- the ground, one or two accents of like chroma, the type pair, the
  density (rows per screen), the radius and spacing scale;
- how the moment that makes a visitor stop is staged in this direction;
- what it gives up: a direction that gives up nothing is the median.

Directions differ on a real axis the owner must choose on: dense tool vs
calm consumer app, colour by person vs colour by role, grid first vs feed
first. Two directions that differ by hue alone are one direction.

The visual clichés discovery listed (what every competitor already looks
like) are excluded from every direction, and said so in the reply.

## Step 3: the canvas

One Design canvas, read `artifact-type/reference/format.md` first if the
canvas type gives it, then:

- one row per direction, a `title1` note naming it above the row;
- one artboard per screen in each row, at the real size of its target
  (1440 wide for a desktop page, 390×844 for a phone), with the product's
  own data from discovery's personas, never lorem ipsum nor invented
  figures: a figure without a source becomes a placeholder in brackets;
- the first screen sent fast, before the rest, so the owner has something
  to look at;
- a sticky under each row: what this direction gives up, and which
  reference it leans on;
- real `<button>`, `<a>`, `<input>` with labels, contrast 4.5:1, tap
  targets 44 px, no emoji icons, no gradient wash, no left-border cards;
- tweaks only for levers that cut across the design (accent, density, dark
  mode), never for copy.

A clickable flow is one artboard per screen joined by links; it is worth
doing only for the main job of the payer (three actions or fewer).

## Step 4: the owner chooses

Reply with the link, the directions in three lines each, the axis they
differ on, and your recommendation with its reason in one sentence. Then
wait. The owner may mix ("the grid of A with the phone view of B"): draw
the mix as a new row, do not argue.

Nobody to ask: recommend one, build its spec as the default, say so in the
spec's first line, and keep the others on the canvas.

## Step 5: the reference screens

Once a direction is chosen, draw it fully: five or six screens, the
complete set a builder needs to start, on a new row of the same canvas.
The screen list of step 1 plus the ones that complete the product's main
jobs (an approval, an empty state, a phone flow of two screens, the page
where a plan or a rule is decided). Each screen is finished enough to be
coded from: every state it must have (empty, loading, error, locked by
plan) is drawn or described in a sticky beside it; data is the personas';
copy is final, in the product's language. The owner reviews this row
once; the orchestrator's briefs then point to these screens by name, and
the page judges compare the running page with them.

## Step 6: the spec, for the builders

`docs/design/DIRECTION.md`, one page, read by every builder brief:

1. the chosen direction's name, the canvas link and the row of
   reference screens, the date;
2. tokens: colours with their contrast pairs, type scale, spacing scale,
   radius, shadows, motion durations; as a `tokens.json` beside it when
   the stack has a theme file (Tailwind theme, CSS variables);
3. the component list each screen needs, with the state each must have
   (empty, loading, error, locked by plan);
4. the screen list with, per screen, the one question it answers, the
   first-screen blocks (four or fewer), the primary action, the moment;
5. what is excluded, from discovery's clichés and from the directions
   not chosen;
6. what was assumed and what the owner must still confirm.

The orchestrator's intake question 7 (the moment) and the recipes
(`recipes/landing-page.md`, `house/ui-rules.md`) are answered from this
file, not re-decided by a builder.

## Hand-off

- **To the orchestrator**: `docs/design/DIRECTION.md`, `tokens.json`
  and the five or six reference screens; every brief that touches a
  screen names the one it builds. Development starts here, not before.
- **To the evaluators**: the direction's name, so the page judge can say
  whether a page still looks like it; the clichés list, as defects.
- **To the bible**: the canvas link and the decision, dated, under
  `product/`.

## What this skill does not do

It does not code, does not name or brand the product, and does not
search the web. It does not run a graded loop on the canvas: a mockup is
judged by the owner's choice, the running page by `atelier-evaluator`.
