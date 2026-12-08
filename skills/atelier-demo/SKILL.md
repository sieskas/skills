---
name: atelier-demo
description: >-
  Prepares and plays a live demo of a web application for its owner or a
  decision-maker: a separate demo stack with seeded accounts, a written
  script, and a scenario replayed in a visible browser at human speed with a
  banner that says what is happening, checks at the key moments and
  screenshots. Use when the user says "show me", "prepare the demo", "demo
  the paid features", "replay the scenario", "I am presenting this to my
  boss", or when an atelier batch is finished and must be shown working.
---

# atelier-demo

A demo proves the product works in front of someone. It is a test that a
person watches: every step is slow enough to follow, and a demo that
"passes" really did what it showed.

## The demo stack

- Its own compose project, its own ports, built from one named commit. It
  is not the branch someone is still working on.
- Seeded accounts, one per plan and role, login and password equal to the
  plan's name (`free`, `pro`, `custom`, `admin`; `pro2` for a second
  member), which exist only on local hosts behind a flag. Never a real customer's data; synthetic
  data is labelled on screen.
- A mail catcher for anything the product sends.
- A reset script that puts the stack back to its starting state in under a
  minute, run before each showing.

Write these in `docs/demo/`: the compose file, the reset script and
`DEMO.md`.

## DEMO.md

One page the presenter can follow without you:

1. **Before.** Start command, reset command, the URL, the logins, what must
   be green.
2. **The story.** Three to five scenes, each one sentence the audience will
   remember, in the order a buyer meets the product: what a visitor sees,
   what a free account sees, what the paid plan adds.
3. **Each scene.** What to click, what appears, the one thing to point at.
4. **If it breaks.** The fallback for each scene (a screenshot, a recorded
   run), and the reset command.
5. **Questions to expect**, with the honest answer, including what is not
   built.

Lead with the moment that makes people stop (`house/ui-rules.md`, "Wow").
Do not open on a login form.

## The scenario

A Playwright script, run headed, one per story:

- `slowMo` of about 120 ms and written pauses: 3 to 5 s for a simple action,
  7 to 10 s when there is something to read. A pace option multiplies the
  pauses, so the same script verifies in seconds and presents in minutes.
- A banner fixed at the bottom of the page states each step in the
  audience's language: what is being done and where to look. Navigation
  removes it, so install it with `context.addInitScript` (it comes back on
  every page by itself) and only change its text at each step.
- Outline the element being discussed and scroll it to the centre before
  talking about it.
- Type like a person in the fields the audience should watch fill.
- An `expect` at every result that matters, and a screenshot at the key
  screens.
- The last step leaves the window open for half a minute.

Develop it headless at a fast pace until it passes three times in a row,
then play it headed. Wait on what the audience will see (a locator, an
`expect`), never on `networkidle`. Record one rehearsal at presenting pace
with `recordVideo`: that file is the fallback "recorded run" of `DEMO.md`.
Keep a trace (`context.tracing`, or `trace: 'retain-on-failure'` under the
test runner) so a failed run can be read afterwards instead of replayed.

## Playing it

1. Check the stack answers and reset it. A scenario that fails on its first
   step wastes the audience's attention.
2. Say what will happen before it starts: which browser, how long, the
   scenes. The window may open behind others.
3. Run it in the foreground, with a temporary browser profile. Never drive
   the presenter's own browser.
4. Afterwards: say what happened with real names and numbers, where the
   screenshots are, and offer a replay or a variant.

One scenario at a time, and never while an evaluation is using the machine.

## Rules

- Never against production. A shared test environment only when the owner
  asks for it in this conversation.
- Test accounts only. Credentials are read from the project's seed files,
  never written in the chat.
- The demo shows what exists. A scene that needs something unbuilt is cut,
  and `DEMO.md` says so under the questions to expect.
- After the showing, ask before removing the demo stack.
