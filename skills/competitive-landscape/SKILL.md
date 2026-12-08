---
name: competitive-landscape
description: >-
  Maps the competitors of a company's offer and decides where it stands: identifies 6 to 8 direct
  and 2 to 3 indirect competitors, profiles their products, integrations, public prices and recent
  moves, compares prices as a year-1 cost per unit, builds a feature matrix and a 2x2 positioning
  map, then proposes three evidence-backed positioning angles and recommends one. Use when the
  user says "who are our competitors", "competitive analysis", "compare us with X", "competitor
  prices", "feature matrix", "positioning map", "how should we position" (in French: "analyse
  des concurrents", "prix des concurrents", "matrice des features", "carte 2x2",
  "positionnement"), or after offer-inventory. Pair with review-mining for customer complaints.
---

# Competitive landscape: who we compete with, at what price, and where we stand

## Inputs

The company's own offer: the `offer-inventory` document if it exists, else run `offer-inventory`
first, or at least read the pricing page. You cannot compare without the company's own prices and
features.

## Output

Sections (a new tab or section of the inventory document when a document connector is attached,
else Markdown):

1. **Summary**: the three main findings, each with its number, and the recommended angle.
2. **Landscape**: one row per direct competitor with type and country, products and who installs
   them, target customers, one strength, one weakness, each name linked to its site. Then the
   indirect competitors in a short list, and the ones screened out with the reason.
3. **Prices compared**: one-off hardware, software, billing unit, and a **year-1 cost per unit**
   (hardware + 12 months of subscription, excluding tax and installation). Say it is your
   arithmetic. Quote-only vendors share one row.
4. **Features compared**: capability by vendor, values `Yes`, `Partial` or `—`, where `—` means
   "not seen on the pages read", never "does not exist". Cover the table stakes of the category
   and the advanced capabilities buyers compare (for a hardware + analytics product: self-install,
   wireless, POS integration, real-time data, staffing, AI assistant, MCP connector, BI or API,
   mobile app, benchmarks, dwell time, heatmaps or zones, demographics, free plan, public prices).
5. **Positioning**: a 2x2 map, three angles, the recommendation, a short fix plan and the pricing
   decisions to make.
6. **Sources and method**: pages opened, what could not be verified, the date.

## Steps

1. **Scope the market** in three or four sentences: who buys, for which uses, which success
   factors matter (price, ease of install, accuracy, integrations, depth of analytics).
2. **Identify competitors** with a research subagent (web search and fetch): 6 to 8 direct
   competitors selling to the same buyers, 2 to 3 indirect ones (same job, other approach). It
   justifies each inclusion and lists the ones screened out. A candidate list helps, but frame it
   as "to check, not to impose", and tell the user you gave one.
3. **Profile each competitor** from its own pages: country, type, products and technology,
   install model, features, named integrations, exact public prices (currency, unit, period) or
   "quote only", one strength, one weakness, moves of the last 12 to 18 months with a source.
4. **Verify yourself** the two or three claims the conclusion rests on, in a browser: the closest
   competitor's price, any "included at no extra cost" claim, any acquisition. Never trust another
   model's acquisition claim: a run once dropped a competitor as "acquired by its biggest rival";
   it had been bought by an unrelated company years earlier and still sold under its own name.
5. **Write the price table and the feature matrix.** Keep units honest (per location vs per
   device), note contradictions between a vendor's own pages, and label a vendor's claims about
   other vendors as unverified.
6. **Draw the 2x2.** Default axes: year-1 cost (low to high) by buying mode (self-serve with public
   prices to quote with professional install). Other axes are fine when justified. Positions of
   quote-only vendors are estimates: say so in the subtitle. With a document connector that draws
   diagrams, draw it and look at a rendered screenshot before moving on; otherwise use a Mermaid
   `quadrantChart`.
7. **Positioning.** Three angles, each grounded in evidence (from `review-mining` when available):

   > For {who} who {what they hate, in plain words}, {product} {does this instead}.
   > Evidence: {theme}, {n} reviews across {n} sources.

   Recommend one in at most three sentences. Never put a competitor's name in a slogan; a named
   comparison page is a legal question.
8. **Fix plan and pricing decisions**: 5 to 8 actions ranked by strength of evidence times ease,
   each with a size (S, M, L), its evidence and "already in the product?" (check the inventory:
   many "missing" features exist but customers do not find them). Pricing questions get their
   own list.

## Rules and gotchas

- Every price has a currency, a period and a URL; every competitor name links to its site.
- B2B vendors often publish nothing: write "quote only", never present an estimate as a price.
- Year-1 cost is the clearest single comparison for hardware plus SaaS offers; show the formula.
- A competitor giving away what the company sells (an AI assistant, a connector) is a pricing
  threat: put it in the summary.
- Ask the user before browsing through their own browser profile; see `review-mining` for access
  limits of review sites.

## When a page refuses the fetch tool

Review sites, dynamic pricing pages and forums often answer a fetch with
403 or an empty shell. That is not a missing fact: search the page on
Google and read it in the user's browser through the Claude in Chrome
extension (or the built-in browser pane), as any visitor would, then
record the URL and the date read. No CAPTCHA solved, no sign-in, no
paywall. A page still unreadable is marked `unread`, never summarised
from a search snippet as if it had been read.
