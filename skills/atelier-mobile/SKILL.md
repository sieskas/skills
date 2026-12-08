---
name: atelier-mobile
description: >-
  Holds a phone screen to a phone's standard, for the atelier pack: the
  numbers that are law and the ones that are advice (touch targets of 24, 44
  and 48, text and field sizes, contrast, reflow at 320 px, zoom, safe areas,
  bottom navigation, thumb reach, response times), each with its source; the
  rules for whoever draws or builds a mobile screen; a measurer script that
  settles what a number can settle on a phone viewport; and a grid with
  anchors for the judges, with what a desktop browser cannot test written
  down. Use when the user says "grade the mobile app", "note l'app mobile",
  "is this screen good on a phone", "mobile criteria", "evaluate the phone
  view", when atelier-design draws a phone screen, when atelier-builder
  ships one, or when atelier-evaluator is asked to measure or judge a screen
  narrower than 768 px.
---

# atelier-mobile

The pack's grid and its measurer were written for pages read on a laptop. A
phone screen fails in ways they do not look for: a target the thumb cannot
hit, a field that makes Safari zoom, a bar that sits under the home
indicator, an action parked in the top corner. This skill adds the phone's
own standard. It does not replace the other skills: the designer, the
builder and the evaluator each load it when the screen is a phone's.

| who loads it | what they take |
| --- | --- |
| atelier-design | "Rules for whoever draws or builds", before drawing a phone artboard |
| atelier-builder | the same rules, and the measurer as a gate before handing over |
| atelier-evaluator, measurer | `scripts/measure-mobile.mjs` instead of `measure.mjs` on phone routes |
| atelier-evaluator, page judge | the grid in `references/grid-mobile.md` and "Judging on a phone" |
| atelier-orchestrator | the grid template when it freezes `GRID.md` for a loop with phone screens |

Every number below comes from `references/criteria.md`: 107 criteria, each
with its threshold, its source and a mark that says whether the source was
read (`[READ]`), reported by a secondary source (`[SUMMARY]`) or could not
be opened (`[NOT READ]`). When you quote a number in a report, quote its ID.
Do not add a number from memory; if a criterion is missing, look it up and
add it there with its mark.

## Which numbers are law, which are advice

Sources disagree, and a grid that mixes a legal floor with a house wish
punishes the wrong things. Keep the three levels apart.

| subject | floor (failing it is a defect of severity 3) | house bar (score 8) | what the platforms ask |
| --- | --- | --- | --- |
| touch target | 24×24 CSS px, or spaced so a 24 px circle on it touches no other target: WCAG 2.5.8, AA (A1) | 44×44 px for every control that is not a link inside a sentence (A2 to A4) | 48×48 dp on Android and in Material (A6 to A9); 1 cm for NN/g (A11) |
| gap between targets | the 24 px circle test (A1) | 8 px (A7, A10) | 12 pt around a control with a background, 24 pt without, at Apple (A5) |
| text | readable at 200 % zoom without loss: WCAG 1.4.4 (B4) | body 16 px, nothing under 12 px | Apple: default 17 pt, minimum 11 pt (B1); Material: body 16/14/12 sp, label down to 11 sp (B3) |
| form field | a visible label tied to the field (G1) | 16 px and more, so iOS Safari does not zoom on focus (B9, `[SUMMARY]`), with `type`, `inputmode` and `autocomplete` (G2, G3) | |
| contrast | text 4.5:1, large text 3:1 (24 px, or 18.5 px bold), interface parts 3:1: WCAG 1.4.3 and 1.4.11 (C1, C2) | the same in both themes (C8) | Apple aims at 7:1 for custom colours in dark mode (C5) |
| width | no sideways scroll at 320 CSS px: WCAG 1.4.10 (B5) | none from 320 to 430, nor in landscape (D3, D7) | |
| zoom | `width=device-width`, no `user-scalable=no`, no `maximum-scale` under 2 (B7, D8) | zoom free | MDN: let it reach 5× |
| meaning | never carried by colour alone (C7) | | |
| gestures | every swipe, drag or pinch has a one-finger alternative on screen: WCAG 2.5.1 and 2.5.7 (A14, A15) | | |
| navigation | | 3 to 5 destinations in a bottom bar, visible, icon and label (E1, E3) | hidden navigation is used less: 57 % against 86 % in NN/g's study (E4) |
| response | | every tap answers within 0.1 s; a sign of work past 1 s (H4) | a progress indicator past 2 s at start (H5) |
| loading | | LCP 2.5 s, INP 200 ms, CLS 0.1 (H1 to H3) | |

Measure in CSS pixels on the web. No source read gives a conversion between
px, pt, dp and millimetres (see "Disagreements between sources" in the
reference): do not invent one. For a native Android target, read 48 dp
where this page says 44 px.

## Rules for whoever draws or builds

1. **One hand, one thumb.** About half of people hold the phone in one
   hand and three in four touches are made with a thumb (F1, F3). The
   screen's main action sits in the lower half or the centre, full width
   when it stands alone. Nothing the reader needs every time lives in a top
   corner. Mark the main action with `data-primary`: the measurer reports
   where it sits.
2. **A destructive action stands apart** from the others, and can be
   undone (F7, A17). Two paired actions sit side by side, not stacked (F8).
3. **Targets of 44 px, 8 px apart.** An icon of 24 px gets its 44 px by
   padding. A link inside a sentence is exempt; a row of small chips is not.
4. **Body text of 16 px, nothing under 12 px.** Fields at 16 px or more.
   Labels above their field, never a placeholder alone.
5. **The safe areas are not yours.** Leave the status bar (about 47 px on
   a recent iPhone) and the home indicator (about 34 px) free. A bar fixed
   to the bottom pads itself with `env(safe-area-inset-bottom)`; a full
   height uses `100dvh` or `100svh`, never `100vh` (D2, D9).
6. **Content before chrome** (E5). Fixed bars take a quarter of the height
   at most. This quarter is a house anchor: the source gives the principle,
   not a number.
7. **Navigation is visible.** Three to five destinations in a bottom bar,
   each with an icon and a label on one line. A menu behind an icon is for
   what is rare.
8. **Nothing works on hover alone** (I1). Pressed, focused, selected and
   disabled states are distinct, and the state is said in words or with an
   icon as well as with colour.
9. **The same information and actions as the desktop**, reorganised: one
   day at a time instead of a week grid, a list instead of a table. What
   was removed is a decision written down, not an accident.
10. **Sessions are short and interrupted** (E6, about 72 s on average in
    NN/g's study). State is saved as it changes; coming back lands where
    the reader left.
11. **Motion**: 150 to 400 ms, in Material's short and medium ranges (H9),
    never endless, off under `prefers-reduced-motion`.
12. **If the content is taller than the screen**, it scrolls inside and the
    action bar stays; at rest nothing is cut without a sign that there is
    more.

## Measurer

`scripts/measure-mobile.mjs` (Playwright, Node 22 or later; run it from a
folder where `playwright` is installed, or copy it there). It opens each
route as a phone: 390×844, touch, device scale factor 2, a mobile user
agent.

```bash
node measure-mobile.mjs --base http://localhost:4300 --routes routes.json \
  --out out/round-1/mobile --ready "[data-app-ready]" --channel chrome
```

`routes.json` is a list of `{ "name", "path", "storage", "steps" }`.
`steps` bring the page to the state to measure, with Playwright selectors:
`[{ "click": "text=Take this shift" }, { "wait": 400 }]`. One route per
state worth judging: a sheet open, a list empty, an error shown.

For each route it records, in `measure-mobile.json`:

- the viewport meta: present, zoom blocked or not, `viewport-fit=cover`;
- sideways scroll at 320, 360, 390 and 430 px, and in landscape;
- touch targets under 48, under 44 and under 24 px; among the last, those
  that also fail the 24 px circle test; pairs closer than 8 px; controls
  without an accessible name;
- text under 12 px, the share of text under 16 px, text under the contrast
  threshold (and how many texts sit on an image or a gradient, which it
  cannot compute);
- fields under 16 px, fields without a name, text fields without
  `inputmode` or `autocomplete`;
- where the `data-primary` control sits (its centre as a share of the
  height), and whether it is on the first screen;
- the share of the height taken by fixed and sticky bars, whether a bar is
  fixed to the bottom, the number of items in a bottom navigation, whether
  the styles mention `safe-area-inset` and `100vh`;
- text boxes that clip under WCAG's text spacing (1.4.12), placeholder
  text left in ("lorem ipsum", TODO);
- layout shift, console errors, endless animations, animations still
  running under reduced motion, and one JPEG.

It exits non-zero on a hard limit: sideways scroll, a target under 24 px
that is not spaced, no viewport meta or zoom blocked, a field under 16 px,
layout shift above 0.1, a console error.

The script measures; it does not understand. A screen where every target
is 44 px and the main action is in the top corner measures clean. A
contrast computed against a solid background says nothing of a text on a
photo. Map the numbers to the grid's measured criteria, list the flagged
routes, and leave taste to the judge.

## Judging on a phone

The page judge's method (atelier-evaluator) applies. On a phone, add:

1. Open the page as a phone, not as a narrow desktop window: touch on, a
   mobile user agent, 390×844, device scale factor 2 or 3. Tap, do not
   click, so that hover styles do not answer for you.
2. Do the screen's main task with one thumb in mind. For each tap, note
   the third of the screen the target is in. A task whose every step is in
   the top third costs points on reach, whatever the sizes say.
3. Count the taps of the main task, and what the reader must type.
4. Rotate to landscape; set the text to 200 %; go to 320 px wide. Report
   what is cut, overlapped or lost.
5. Look at the first and last 50 px of the screen: is anything under the
   status bar or the home indicator?
6. Tap every control once. A control that does not answer within the
   render you were given is listed, not guessed at.
7. Compare with the desktop version of the same screen when there is one:
   what information or action is missing on the phone?

### What a desktop browser cannot tell you

Say it in the report under "could not be tested", every time:

- thumb reach on a real hand, and one-handed use while walking;
- the iOS Safari zoom on a small field, the real safe-area insets, the
  on-screen keyboard covering a field (G4, D10);
- haptics (K3), Dynamic Type and the system font scale (B2);
- VoiceOver and TalkBack: the accessibility tree shows names and roles,
  not how the screen reads aloud;
- speed on a mid-range phone on a slow network: a lab figure from a laptop
  is a lower bound, not the reader's experience.

## Grid

`references/grid-mobile.md` holds the template: nine measured criteria
(p1 to p9) and seven judged (q1 to q7), each with what a 10, an 8, a 5 and
a 2 look like. Copy it into the loop's `GRID.md`, strike what does not
apply (a screen without fields has no p5), and freeze it. Bar: 8 on each,
no open defect of severity 3 or 4. A target under 24 px without spacing, a
blocked zoom, sideways scroll at 320 px, a meaning carried by colour alone
and a gesture without alternative are severity 3 by themselves: they are
the floor of the table above.

A mock-up drawn on a canvas is graded with the same grid. Write at the top
of the report that it is a mock-up, and move to "could not be tested"
whatever depends on a running application (speed, saved state, real data).

## What goes wrong

- Judging a phone screen from a screenshot of a desktop window resized to
  390 px: hover answers, the mobile layout may not even load, and nothing
  is tapped.
- A static render: the judge scores feedback on controls that cannot
  answer. Give the judges a page they can tap, or tell them which states
  are frozen.
- Converting 44 pt, 48 dp and 9 mm into one "real" pixel value. Keep the
  floor (24 px) and the bar (44 px) apart, and name the platform.
- Scoring reach from sizes alone. Size is measured; reach is judged.
- A grid that asks for body text of 16 px everywhere: captions and labels
  are legitimately smaller. The floor is 12 px; the 16 px is for running
  text and for fields.

## Sources

WCAG 2.2 and the W3C notes on mobile; Apple Human Interface Guidelines;
Android and Material documentation and Google Play's core app quality
list; Nielsen Norman Group on mobile usability, touch targets, navigation
and response times; Steven Hoober's observations of how people hold and
touch phones; web.dev on Core Web Vitals, tap targets and viewport units;
Baymard on inline validation; the MARS scale. Full list, with what could
not be read, in `references/criteria.md`.
