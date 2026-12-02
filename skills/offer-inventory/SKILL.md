---
name: offer-inventory
description: >-
  Builds a sourced inventory of everything a company sells — software modules and features,
  devices or hardware, integrations, plans, prices and commercial terms — by crossing the
  product's own source code with its public website and help center, then lists the gaps between
  what the site promises and what the code actually does. Use when the user asks "what do we
  sell", "list our features / products / devices / prices", "inventory of our offer", "what does
  the code really support", "site vs code gaps" (in French: "qu'est-ce qu'on vend", "inventaire
  de l'offre", "liste des features", "écarts entre le site et le code"), or as the first step of a
  feature, competitor or positioning study. Next: competitive-landscape, then review-mining.
---

# Offer inventory: what we sell, from the code and the site

A factual, sourced inventory that later analyses (competitors, reviews, positioning) build on. It
answers four questions: which software modules and features exist and in which state, which
devices the product supports, which integrations really work, and what it all costs. Then it
lists where the website and the code disagree.

Agent briefs to copy: [references/agent-briefs.md](references/agent-briefs.md).

## Inputs to ask for (once, up front)

- The product repositories and their integration branch (often `dev` or `main`).
- The public website and help center URLs.
- Where the result goes: a document connector if one is attached (Claude Docs, Google Docs,
  Notion...), else a Markdown file in the working folder.

## Output

One document in the user's language. Keep domain terms exactly as the code names them (do not
translate entity names). Sections:

1. **Summary**: what the company sells in one screen (device prices, plan prices, number of
   integrations, target customers).
2. **Software modules and features**: one row per module with what it does for the customer, how
   it is reached (web, mobile app, e-mail, API, BI, AI assistant), and its state (live, legacy,
   disabled in production, being built). Then what each plan unlocks according to the code, the
   KPIs computed, the report types, the roles and the entity hierarchy.
3. **Devices and hardware**: one row per device family the product can read (own and third
   party, sold or not), with maker, what it measures, how data arrives, sold on the site (yes /
   no) and state in the code. Then a short spec sheet of the devices actually sold.
4. **Integrations**: POS, e-commerce, ERP, BI, AI / MCP, API, files, SSO, with type, data
   direction, announced on the site (yes / no) and real state.
5. **Prices and plans**: devices (one-off, each currency, rebates), plans (monthly and prepaid,
   each currency, what each adds), commercial terms, then how billing and licences are modelled
   in the code.
6. **Gaps between site and code**: a table "what the site says / what the code shows", then the
   open questions as a checklist the team can tick.

## Steps

1. **Open the document skeleton first** (one placeholder per section) when a document connector
   exists, so the user sees the plan while research runs. Say in one line what is running.
2. **Fan out three read-only subagents in parallel** (briefs in `references/agent-briefs.md`):
   code features and modules; code devices, integrations, licensing and billing; public website
   plus help center home. Each returns a compact table with file paths or URLs. Keep their
   conclusions, not their file dumps.
3. **Verify prices yourself** in a browser. Pricing pages often default to one currency and one
   billing mode: toggle currency and monthly / prepaid and read the live numbers. Never take a
   price from a search snippet; snippets keep old prices for months.
4. **Write one section at a time** as results arrive, so the document grows in front of the user.
5. **Cross-check before writing the gaps**:
   - plan gating in the code against the site's plan comparison;
   - integrations announced on the site against their status in the code;
   - numbers that differ between pages (report counts, savings percentages, customer counts);
   - an integration "missing" from the code may be served by the generic API or a scheduled
     export: check the help center before calling it a gap;
   - the help center may name plans differently from the pricing page.
6. **Gaps and open questions**: a table, then a checklist.

## Rules and gotchas

- **Read the integration branch, not the checkout.** Local working copies and worktrees may be
  weeks old. Use `git grep <pattern> origin/<branch>` and `git show origin/<branch>:<path>`;
  never switch branches in the user's repository. Skip worktree copies of the same repository.
- **Read only**: no build, no commit, no application started.
- **Secrets**: agents reading the code may notice hard-coded secrets. Tell the user separately in
  chat; never put them in the document.
- **Deductions are labelled**: a hardware maker inferred from a MAC prefix or a driver name is a
  deduction; ask the user to confirm it before the document is shared.
- **Every fact has a source**: a URL opened or a file path. Date the prices. Say what was not
  verified.
- **Prices often live outside the code** (billing platform): say so rather than guess.
- **Many "missing" features exist but are not discoverable**: keep the inventory handy; review
  analyses will reuse it to tell real gaps from discoverability problems.
