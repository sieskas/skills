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

No existing product: skip `offer-inventory`. Do not rewrite what these
skills produce; link to it.

## Step 2: how competitors gate access

The feature matrix says what exists. This step says how a buyer gets in.

For each competitor, read from its public pages:

| question | record |
| --- | --- |
| What does an anonymous visitor see? | real data, a sample, a screenshot, nothing |
| What does a free account get? | scope, history, freshness, limits |
| What is paid, and how is it marked? | feature, plan, badge or wall |
| How does one subscribe? | self-serve card, trial, demo call, quote |
| Delivery | app, export, API, alerts, how fresh |
| Proof | methodology published, sample, sources, who is behind it |

End with what is standard in this market (do it), what nobody does (an
opening), and what everybody does badly.

## Step 3: buyers, and whether they would pay

Three buyer types at most. For each: the job they hire the product for,
what they use today and what it costs them, what would make them subscribe,
what would make them leave, what is missing. Score "would pay" 0 to 10 with
the reason.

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

## Step 5: plans and price

Propose, do not decide:

- Three plans at most: what a visitor sees, what free gives, what paid adds.
  Free must be real and complete on something; paid must be visibly more.
- For each paid plan, a price with its reasoning: competitors' first-year
  cost for a comparable scope, the buyer's current spend, the cost to serve.
  Give a recommended figure, a floor and a ceiling.
- One alternative worth testing (a regional offer, an introductory year, a
  usage-based tier) and what it would prove.
- What a plan may never contain for legal or contractual reasons.

A price is a hypothesis until someone has paid it. Say what would confirm
or refute it.

## Step 6: risks and permissions

Ownership of the work; rights on the data; privacy; claims the product
makes that it must be able to prove; anything that needs a lawyer or a
manager's yes before it is shown outside. One line each: the risk, who
clears it, whether it blocks building or only publishing.

## Step 7: the decision brief

`docs/discovery/BRIEF.md`, one page, in the reader's language, for someone
who has ten minutes:

1. What it is and for whom, in two sentences.
2. Why now: the opening found in steps 1 and 2.
3. The plans and the recommended price.
4. What exists today and what it would take to ship.
5. The decisions needed, each as a question with a recommendation.
6. The risks that block.
7. What was not verified.

If slides are wanted, they follow the brief: one idea per slide, the
decisions on the last one.

Run `cross-ai-check` on the three findings that carry the recommendation
before the brief goes out.

## Hand-off

- **To the bible** (`project-bible`): competitors, prices and access models
  as dated notes under `market/`, raw captures under `sources/`, the plans
  under `product/`.
- **To the orchestrator** (`atelier-orchestrator`): a filled draft of its
  intake file with the buyers, the plans, the languages, what must never
  leave, and the moment meant to make a visitor stop. The owner confirms
  instead of answering from scratch.
- **To the evaluators**: the three personas.

## What this skill does not do

It does not build, name or brand the product, and it does not contact
anyone. Prices and plans it proposes are shown nowhere until the owner
decides.
