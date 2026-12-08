# Recipe: the landing page

The one page built as a sequence of full screens. Its job is to make a
first-time visitor understand, trust and want the product in under a
minute, without an account.

## Shape

A story in five to seven screens, each one idea. A common order:

1. **The claim and the proof at once.** What the product is, for whom, and
   real data already on screen. Not a slogan over a stock image.
2. **The moment.** The one thing that makes people stop: data that draws
   itself, a map that answers when touched, a figure in the visitor's words.
3. **How it works**, in three steps or one picture.
4. **Why trust it.** How the numbers are made, what stands behind them, a
   sample of the paid product.
5. **Who it is for.** The buyers of the discovery study, each with the
   question the product answers for them.
6. **Plans and price**, without having to ask.
7. **The last screen: the upsell and the footer.** The only place that
   pushes.

## Rules

- **Every screen fills the window** (height minus the sticky header), is a
  complete composition, and cuts nothing at the bottom edge at 1280×720,
  1440×900, 1860×850 and 1920×1080. On a phone, sections stack at natural
  height and each starts cleanly.
- **Page Down, Space and the scroll cue move one screen**; in-page links
  land on a screen's title. No scroll hijacking: the wheel stays the user's.
- **Complete for an anonymous visitor.** Nothing blurred, nothing locked,
  nothing that needs an account to make sense. What is paid is named, not
  teased.
- **The upsell lives on the last screen only.** No interstitial, no sticky
  banner, no pop-up.
- **A signed-in account does not see the landing page**; it goes to the
  application. A paying account sees no price anywhere.
- **Motion carries meaning**: data animating into place, a transition
  between states. 150 to 400 ms, never blocking, never shifting layout,
  complete and static under `prefers-reduced-motion`.
- **Readable within 400 ms**, layout shift under 0.1, the first load under
  the weight ceiling. Heavy visuals load after the first screen is readable.
- **Cognitive load per screen**: one idea, one action at most, a handful of
  figures. A screen that needs a paragraph of explanation is two screens or
  none.
- **Every language**, with the longest one used to design the widths.

## What goes wrong

- A hero that is only a promise: the visitor leaves before the second
  screen. Put real data in the first.
- Each round adds a block. A round that adds says what it removes.
- Screens forced to fill the window with too little content: empty bands.
  Compose the screen (two columns, a larger visual) or merge it with its
  neighbour; never pad.
- A beautiful first load that jumps when the data arrives. Reserve the
  space.
- Applying this recipe to application pages. Data pages read in natural
  flow; forcing them into screens leaves a third of each screen empty.

## Grid for a loop on the landing page

Measured: nothing cut at each core viewport, layout shift, weight, time to
readable, tap targets on phone.

Judged: understood in five seconds · the moment that makes people stop ·
trust · what paid adds · hierarchy and finish · motion · each buyer's
"would pay" from the discovery study.

Bar 8 on each; 9 on the moment and on motion, because this page exists for
them.

## Tests

- Per screen and core viewport: nothing straddles the bottom edge.
- Layout shift under 0.1 on phone and desktop, with slow data.
- The page is complete with JavaScript animations disabled.
- A signed-in account is redirected to the application.
- Every key in every language; no price shown to a paying account.
