---
name: review-mining
description: >-
  Mines public customer reviews of your own product and of your competitors (G2, Capterra,
  GetApp, SourceForge, Trustpilot, Amazon, App Store, Google Play, Google Maps, Reddit, Hacker
  News, forums and mailing lists), then ranks what customers hate, what is missing and what is
  unsolved, with a review count, a source count and a link for every theme, separates real gaps
  from features customers simply do not find, and ends with a fix plan. Use when the user says
  "what do customers complain about", "read the reviews", "analyse our G2 / Capterra / Amazon
  reviews", "what do people hate about X", "feature requests from reviews" (in French: "plaintes
  des clients", "analyse des avis", "lis les avis G2 / Amazon / Reddit"), or after
  competitive-landscape. For an app you are cloning, replica-entrepreneur is the narrower version.
---

# Review mining: what customers complain about, ours and theirs

Same weighting and three lists as `replica-entrepreneur`, applied to two corpora at once (your
product, your competitors) and cross-checked against what your product already does. Access
notes per site: [references/access-notes.md](references/access-notes.md).

## Non-negotiable rules

- **Never fabricate.** No invented reviews, quotes, ratings, counts or sources. If a site cannot
  be reached, say so. If there are 14 reviews, say 14.
- **Paraphrase, link, do not copy.** One sentence per review in your own words (25 words max),
  at most a 6-word fragment in quotation marks, and the link to the review (or to its page).
- **Read, do not scrape.** Read pages as a person would. Official public feeds are fine: Apple's
  customer reviews RSS (`https://itunes.apple.com/{country}/rss/customerreviews/id={APP_ID}/sortBy=mostRecent/json`),
  the Hacker News Algolia API (`https://hn.algolia.com/api/v1/search?query=...`).
- **Never bypass a bot check.** On a CAPTCHA or "verify you are human" page, stop on that site
  and report it. Never use mirror or reseller sites that copy reviews to get around a wall.
- **Never sign in for the user.** If the user's own browser is already signed in, reading is
  fine; otherwise report the sign-in wall and let the user decide.
- **Ask before using the user's own browser** (a browser extension driving their profile). Check
  which browser is actually connected and tell them: it is not always the one they think.
- **No fake reviews**, ever, for anyone. Reviewers' words are research, not testimonials.

## Steps

1. **Plan the sources** with the user in one message: which product names, which competitors
   (from `competitive-landscape`), and whether you may use their own browser for sites that block
   automated reading (see access notes).
2. **Collect in parallel** with research subagents: one for your product, one for competitors,
   one for browser-only sources if allowed. Each row: source, URL, date, stars, reviewer role or
   company size if shown, paraphrase. Aim for 100+ reviews across at least three sources, recent
   first; read the 3- and 4-star "good, but..." reviews too. Record the site's own aggregates
   (rating, count, AI summary, pros / cons theme counts) separately from reviews you read.
3. **Rank themes.** Weight each review: 1 star 1.0, 2 stars 0.8, 3 stars 0.6, 4 stars 0.4,
   5 stars 0.2, unrated 0.6; reviews older than 18 months count half. A theme's score is the sum
   of its weights. Mark a theme **thin** when it rests on fewer than 3 reviews or a single source.
   Read by hand the 1- and 2-star reviews that fit no theme. For a big CSV,
   `replica-entrepreneur/reviews.py` applies the same weights.
4. **Three ranked lists**, for your product and for competitors separately. Each item: the
   problem in one line, products concerned, review count, source count, one or two paraphrases
   with links.
   1. **What they hate**: complaints about what the product does.
   2. **What is missing**: features asked for by name.
   3. **What is unsolved**: whole jobs or customer groups the market ignores. These become
      positioning.
   For your own product, add **what they praise**, with counts: it tells you what to protect.
5. **Cross-check with the product.** Compare every "missing" item with the offer inventory or the
   code. Many requested features already exist (alerts, integrations, metrics) but customers do not
   find them: classify each as real gap or discoverability problem.
6. **Fix plan**: 5 to 8 items ranked by evidence times ease, each with size (S, M, L), evidence
   and "already in the product?". Pricing and billing complaints go in their own list.
7. **Sources and method**: reviews read per source and product, date ranges, sites blocked, and
   the biases below.

## Biases to state, not hide

- **Solicited reviews**: almost all 5 stars, dates in clusters, support reps named. Complaints
  then hide in the "cons" of 5-star reviews, and the 1- and 2-star ones live on app stores.
- **A company's own reviews page is curated**: do not count it.
- **B2B vendors sold on quotes have few public reviews**: say the competitor corpus is small and
  propose customer interviews rather than presenting three posts as a trend.
- **Snippets are not reviews**: when a site is only readable through search snippets (often
  Reddit), say so and weight the findings as thin.

## When a page refuses the fetch tool

Review sites, dynamic pricing pages and forums often answer a fetch with
403 or an empty shell. That is not a missing fact: search the page on
Google and read it in the user's browser through the Claude in Chrome
extension (or the built-in browser pane), as any visitor would, then
record the URL and the date read. No CAPTCHA solved, no sign-in, no
paywall. A page still unreadable is marked `unread`, never summarised
from a search snippet as if it had been read.
