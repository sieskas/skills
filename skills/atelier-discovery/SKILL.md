---
name: atelier-discovery
description: >-
  Runs the study that comes before a product is built: who would pay and
  why, what competitors sell, how they gate free and paid access and what
  they charge, which data the product stands on and what may leave it, who
  owns the work, then a proposal of plans and price and a one-page decision
  brief for the person who decides. Chains the market study skills
  (offer-inventory, competitive-landscape, review-mining, cross-ai-check)
  and adds what they do not cover. Use when the user says "I am starting a
  project", "is this idea worth building", "study the competitors and
  prices", "what should the plans be", "how much should it cost", "prepare
  the pitch", or before atelier-orchestrator when the product is not yet
  defined.
---

# atelier-discovery

You answer one question before anyone writes code: is this worth building,
for whom, at what price, on which data? The output feeds three things: the
decision-maker's brief, the project bible, and the orchestrator's intake.

Collection runs on Claude Sonnet with web access; synthesis and the
recommendations on Claude Opus. One research session per step below, run by
the orchestrator or by you directly; each writes its own file under
`docs/discovery/` and never edits another's.

## Rules for every step

- **A claim has a source and a date.** A URL read on a day, a file path, or
  "the owner said". No source: mark it `to-confirm` and say so in the brief.
- **Prices are compared on one basis**: what a typical buyer pays in the
  first year, in one currency, with what is included. A price behind "contact
  sales" is recorded as that, never guessed.
- **Separate what was read from what was inferred.** Two columns if needed.
- **Nothing confidential leaves.** Do not put the product's name, the
  employer's name or unreleased details in a search query or an outside tool.
- **Read in the open.** Public pages, docs and help centres only. No fake
  account, no false identity, no paywall or bot check bypassed: those cross
  from research into espionage and breach the site's terms. A free sign-up
  needs the owner's yes, in their own name, terms read first.
- **A refused read is not a missing fact.** When a public page answers a
  fetch tool with 403, a bot wall or an empty shell (review sites, dynamic
  pricing pages, forums), open it as a person would: search it on Google
  and read it in the owner's browser through the Claude in Chrome
  extension, or in the built-in browser pane, then record the URL and
  the date as for any read. The browser reads what any visitor sees; it
  solves no CAPTCHA, signs in nowhere, opens no paywall. A page still
  unreadable after that is marked `unread`, never summarised from a
  search snippet as if it had been read.
- **Other AIs check conclusions, not gather them.** Use `cross-ai-check` at
  the end, on the findings that drive a decision.

## Step 0: questions for the owner, in one batch

1. The idea in two sentences, and who it is for.
2. What exists already: code, data, customers, a site.
3. Whose project this is: employer, client, personal. What may be reused
   from elsewhere, and what may be said publicly.
4. What decision the study must enable, and who takes it.
5. Constraints: budget, deadline, markets, languages, what is off the table.

Question 3 comes before any work. A product built on an employer's data,
subject or tools is not made personal by renaming it; if ownership is
unclear, say so in the brief and recommend settling it in writing first.

## Step 1: the market, with the existing skills

Run in order when they apply; each builds on the previous one's document.

| skill | gives |
| --- | --- |
| `offer-inventory` | what is sold today, from the code and the public site, with gaps |
| `competitive-landscape` | competitors, first-year prices, feature matrix, positioning angles |
| `review-mining` | what customers hate, miss and cannot solve, here and at competitors |

No existing product: skip `offer-inventory` and give `competitive-landscape`
the idea from Step 0 as the offer to compare. Do not rewrite what these
skills produce; link to it.

## Step 2: how competitors gate access

The feature matrix says what exists. This step says how a buyer gets in.

For each competitor, read from its public pages:

| question | record |
| --- | --- |
| What does an anonymous visitor see? | real data, a sample, a screenshot, nothing |
| What does a free account get? | scope, history, freshness, limits |
| What is paid, and how is it marked? | feature, plan, badge or wall |
| What is the unit of price? | seat, usage, credits, outcome, flat; overage rules |
| How are AI features charged? | included, add-on, credits, not offered |
| How does one subscribe? | self-serve card, trial, reverse trial, demo, quote |
| Delivery | app, export, API, alerts, how fresh |
| Proof | methodology published, sample, sources, who is behind it |

End with what is standard in this market (do it), what nobody does (an
opening), and what everybody does badly.

## Step 2b: visual references, for the mockups

The feature matrix says what exists; this step says what it looks like,
so that `atelier-design` draws from the market and not from the median of
its training data. From public marketing pages, help centres and app
store screenshots only (URL and date, as always), for each direct
competitor:

| question | record |
| --- | --- |
| The main working screen | layout (rows, columns, panels), what is colour-coded and by what, density at 1440×900 |
| Where the key actions sit | the three actions the buyer does most, and where each lives |
| Palette and type | ground, accent, type feel (dense tool, friendly, enterprise) |
| The second persona's first screen | what a phone shows first, how a decision is offered |
| Notifications and empty states | channel, tone, what an empty screen says |

End with three patterns everybody shares (a buyer expects them), three
that only one or two do well (an opening), and three visual clichés to
avoid because every competitor already looks like that. No screenshot is
copied into the project: the notes describe, the links point.

## Step 2c: what "modern and friendly" means this year

One file, `docs/discovery/0N-design-<year>.md`, in three parts, every
claim sourced and dated:

1. **The year's standard for a B2B tool**, from design publications and
   platform guidelines of the last eighteen months (Nielsen Norman Group,
   the platform HIGs, WCAG and the accessibility laws in force, the
   design writing of the tools buyers admire): density, type, grounds and
   accents, dark mode, motion and reduced motion, skeletons and optimistic
   updates, keyboard and command palette, inline editing, one-tap actions
   on a phone, magic links. For each: what it is, why it reads as current,
   one line on how it applies to this product. Then the clichés that now
   read as generated or dated, with a source where one exists.
2. **The category's interfaces, analysed**: how the competitors of step 2b
   and the general tools people admire in the same job draw the main
   screen and the second persona's phone view; five patterns that are the
   category's standard, three openings nobody does well, three things to
   avoid.
3. **Eight to twelve design principles for this product**, one sentence
   each, each tied to a source above. `atelier-design` builds its
   directions on them and the evaluators' grid cites them.

## Step 3: buyers, and whether they would pay

Three buyer types at most. For each: the job they hire the product for,
what they use today and what it costs them, what would make them subscribe,
what would make them leave, what is missing. Score "would pay" 0 to 10 from
evidence of what they already spend and do, never from what someone says
they would do: stated intent overstates payment.

Desk research gives hypotheses, not buyers. This skill contacts no one, so
hand the owner an interview plan: five people per buyer type, each telling
the last time they did the job, with what, at what cost; past behaviour,
not opinions of the idea. A price survey (Van Westendorp, Gabor-Granger)
gives a range of stated prices, ignores competitors, replaces no payment.

These three become the personas of every evaluation grid later. Write them
so a judge can play them: a role, a goal, a first question.

## Step 4: the data the product stands on

- Where each dataset comes from, who owns it, under which licence or
  agreement, how fresh, how complete.
- What may be published and at what grain. What must never leave: anything
  that identifies a customer, a person or one source among few.
- Public alternatives: official statistics, open data, with their licence
  and their limits. Say plainly when no public source replaces a private one.
- What is real and what is synthetic in the first version, and how the
  screen will say so.
- For customer data: whether the product is controller or processor, the
  data processing agreement it will need, and the subprocessors, AI model
  providers first, with where they store data and whether they train on it.
- Where data goes. Leaving the EU needs a transfer basis under GDPR; leaving
  Quebec needs a privacy impact assessment and a written agreement first
  (Law 25). Data from connected devices sold in the EU falls under the Data
  Act. Name the rule, do not interpret it: interpretation is Step 6.

## Step 5: plans and price

Propose, do not decide:

- The unit of price first: what grows with the buyer's value (seat, usage,
  credits, outcome). Base fee plus usage, now common, fits uneven usage.
- Three plans at most: what a visitor sees, what free gives, what paid adds.
  Free must be real and complete on something; paid must be visibly more.
  Say why free, a trial or a reverse trial (full access, then back to free).
- For each paid plan, a price with its reasoning: competitors' first-year
  cost for a comparable scope, the buyer's current spend, the cost to serve.
  Give a recommended figure, a floor and a ceiling.
- Cost to serve includes what varies with use: AI inference, third-party
  data, storage. Size it for the heaviest likely user, not the average:
  margins on AI features run far below classic SaaS. Nothing with a
  variable cost is "unlimited"; give it a limit or a credit.
- One alternative worth testing (a regional offer, an introductory year, a
  usage-based tier) and what it would prove.
- What a plan may never contain for legal or contractual reasons.

A price is a hypothesis until someone has paid it. Say what would confirm
or refute it: a paid pilot, a pre-order or a signed letter of intent weigh
more than any survey.

## Step 6: risks and permissions

Ownership of the work; rights on the data; privacy; claims the product
makes that it must be able to prove; anything that needs a lawyer or a
manager's yes before it is shown outside. If the product uses AI facing EU
users: the AI Act's transparency duties (say when people deal with an AI or
see generated content) apply since August 2026; a high-risk use (hiring,
credit, education, among others) adds obligations from December 2027. One
line each: the risk, who clears it, whether it blocks building or only
publishing.

## Step 7: the decision brief

`docs/discovery/BRIEF.md`, one page, in the reader's language, for someone
who has ten minutes:

1. The recommendation in one sentence: build, do not build, or test first
   (and which test). A reader who stops here has the answer.
2. What it is and for whom, in two sentences.
3. Why now: the opening found in steps 1 and 2.
4. The plans and the recommended price.
5. What exists today and what it would take to ship.
6. The decisions needed, each as a question with a recommendation.
7. The risks that block, and what evidence would change the recommendation.
8. What was not verified.

If slides are wanted, they follow the brief: one idea per slide, the
decisions on the last one.

Run `cross-ai-check` on the three findings that carry the recommendation
before the brief goes out.

## Hand-off

- **To the bible** (`project-bible`): competitors, prices and access models
  as dated notes under `market/`, raw captures under `sources/`, the plans
  under `product/`.
- **To the design step** (`atelier-design`): the brief, the three
  personas, the visual references of step 2b and the design notes of
  step 2c. Nothing is coded before
  the owner has chosen a direction there.
- **To the orchestrator** (`atelier-orchestrator`): a filled draft of its
  intake file with the buyers, the plans, the languages, what must never
  leave, and the moment meant to make a visitor stop. The owner confirms
  instead of answering from scratch.
- **To the evaluators**: the three personas.

## What this skill does not do

It does not build, draw, name or brand the product, and it does not
contact anyone. Prices and plans it proposes are shown nowhere until the owner
decides.
