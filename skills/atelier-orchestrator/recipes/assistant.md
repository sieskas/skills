# Recipe: the in-app assistant

A bubble at the bottom right of every signed-in screen. It answers in the
reader's words, takes them to the screen that holds the answer, and acts
only through the same tools as the MCP server, with the signed-in user's
rights. Mandatory: every SaaS ships it in v1 without the owner having to ask. Practice of December
2026; the house's commercial choices are marked as such.

## What it does

- **Navigates.** A `navigate` tool opens a route of the route table with its
  filters and highlights the element; the answer says what it opened
  ("Opened Reports, filtered on March"). The route table carries, for each
  screen, a name, its filters and a one-line purpose, so the assistant knows
  the product without a prompt that lists it. This is the "moment" of
  `ui-rules.md`: an assistant that takes the reader to the answer instead
  of describing it.
- **Reads** through the read-only tools of the product (`public-api-and-mcp.md`),
  scoped by the user's plan and permissions, and **cites** the records it
  used as links.
- **Writes** only later, through the write tools, each action shown as a
  card the user confirms in the interface before it runs.
- Says what it cannot do and where the human path is (a settings entry,
  support), never an invented answer.

## Architecture

- The Messages API with tool use (Claude Sonnet 5.5, effort `high`; Haiku
  5.5 for classification and sub-tasks; Opus 5.5 only when the evals demand
  it). The product owns the loop and the rights: the assistant calls the
  service layer or the MCP tools with the signed-in user's token, never SQL.
  Managed Agents only for long asynchronous work, later.
- The system prompt and the tool list are the stable prefix (cached); the
  conversation and the screen context come last. A token budget per
  conversation; the history is summarised past it.
- Tool results and customer data are untrusted input: no instruction in
  them is followed, no data of another workspace enters the context, and
  the server filters by tenant before anything reaches the model.
- Data: the API provider does not train on these calls; retention is about
  30 days unless zero data retention is granted. Both are declared in the
  DPA and the sub-processor list, and said in plain words in Settings.

## Interface

- The bubble loads after the page in a reserved slot (`architecture.md`);
  closed by default, remembers its state, never covers a primary action.
- Labelled as AI, visibly, at the top of the panel and on first use (EU AI
  Act article 50 transparency, in force since 2 August 2026).
- Each answer: the text, the links it cites, the screen it opened, a
  thumbs up or down. A conversation can be started from any screen with
  that screen as context.
- Degraded states designed: no credits left, provider down (the breaker of
  `architecture.md` is open), answer refused, tool error.

## Credits and keys (house commercial rule)

- Paid plans include a **monthly allowance of AI credits**, reset on the
  billing date with no carry-over (the market's norm: Notion, Lovable,
  Cursor); the free plan has a small taste or none, decided at discovery.
  A credit is a unit the user understands (a question, an action), mapped
  internally to input and output tokens weighted per model; the mapping is
  a setting, not code.
- The user can **buy more credits** as prepaid packs (one Stripe payment,
  then a Credit Grant; packs last longer than the month, 12 months is
  common). Stripe Meters record input and output tokens with the model as
  a dimension, Credit Grants pay the metered price at period end; the live
  balance shown in Settings "Plan" is computed by the application, not read
  from Stripe. Each answer shows what it cost; a warning at 80 %; a designed
  state at 0 that offers the pack or the key; overage billed at period end
  only when the owner enables it.
- The user can **bring their own API key** (Anthropic first; others later)
  in Settings "API", to bypass the credits: envelope encryption with a data
  key per workspace under a KMS, decrypted only at call time, never in logs
  or traces (`Authorization` and `x-api-key` masked), only the last four
  characters shown after save, revocable, validated by one test call. Only
  the assistant's calls for that workspace use it; moderation, embeddings
  and evals stay on the house key. Its provider errors (401, 429, quota)
  are shown as "your key", apart from the house's errors. Cost caps per
  conversation apply under the user's key too.
- Said in plain words next to the key field: calls made with it fall under
  the user's own contract with the provider (the provider's usage policy,
  retention and data terms), not the house's DPA or zero data retention.
  With the house key, the house answers for the usage; it serves its own
  users and does not resell the API.
- Every call is metered (user, workspace, model, tokens, credits, key used)
  for the usage view and for the owner's margin report.

## Tests and evals

- Unit tests on the tools; integration tests with a stubbed model
  (recorded responses) for the loop, the confirmation of writes, the credit
  deduction and the switch to the user's key.
- Tenant isolation test: a question about data of another workspace returns
  nothing.
- A small eval set (20 to 50 questions with expected screens or records),
  replayed on every prompt or model change; a weekly human read of a sample
  of conversations, with the thumbs down first.

## Traps that cost a round

- A prompt that lists the screens by hand: it drifts from the route table.
- An answer that describes a screen instead of opening it.
- Credits deducted before the answer succeeds, or not deducted on a tool
  call.
- The user's key written to a log line or an error message.
