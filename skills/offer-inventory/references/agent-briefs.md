# Agent briefs for the offer inventory

Three read-only subagents run in parallel. Each brief states the goal, where to look, what to
return, and asks the agent to say what it could not find. Replace the bracketed parts.

## 1. Code: features and modules (search agent, very thorough)

> Goal: inventory the user-facing features and functional modules of [product] from its source
> code. This feeds a "what do we sell" document; return the conclusion, not file dumps.
>
> Where to look: [backend repo] on `origin/[branch]` (read with `git grep` and `git show`, never
> switch branches), the web front ends (router and menu definitions), the mobile app. Skip
> worktree copies. Good signals: UI menus and routers, report definitions, REST controllers,
> scheduled jobs, permission / role / scope enums, settings screens, alerts, scheduling,
> campaigns and events, dashboards, exports, AI or MCP tools, BI endpoints.
>
> Return (about 900 words): a table Module | what it does for the customer | entry points | how
> the customer reaches it | status (live, legacy, disabled behind a flag, being built); the KPIs
> computed; the report types; the role and entity-hierarchy model; any product packaging (plans,
> feature flags per account, tiers). Cite file paths. Say what you could not find.

## 2. Code: devices, integrations, licensing (search agent, very thorough)

> Goal: from the source code, inventory (a) the devices or hardware the product supports,
> (b) its POS, e-commerce, ERP, BI, AI and API integrations, (c) how licensing, plans and billing
> are modelled, including any price found in the code.
>
> Return (about 900 words): a devices table (family, vendor, what it measures, how data reaches
> the product, status, code location); an integrations table (type, direction, status, code
> location); licensing and pricing (licence classes and checks, per-unit counting rules, plan
> enums, billing-platform plan codes, exact amounts if any); what you could not find. Mention
> hard-coded secrets only as a separate side finding, never quote them.

## 3. Public website and help center (web agent)

> Task: summarize what [company] sells from its public website. Read the home page, then follow
> the site's own navigation: products or solutions, features, hardware, integrations, pricing,
> plans or shop, industries, case studies, about (about 15 pages). Then read only the help center
> home page for its categories.
>
> Return (about 900 words), with the URL of every page opened: product lines and their exact
> names; software features as marketed; devices (models, what they measure, sold, leased or
> included); integrations named; pricing (exact amounts and currencies, plans, rebates, terms;
> say clearly if no price is public); target customers and named customers; help center
> categories. Never invent; say which pages failed to load.
