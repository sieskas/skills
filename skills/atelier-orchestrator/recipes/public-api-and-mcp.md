# Recipe: the public API and the MCP server

A SaaS built by the atelier exposes what its screens do: a public REST API
for scripts and integrations, and an MCP server so an agent (Claude,
ChatGPT, an IDE) can work in the product on behalf of a signed-in user.
Both are mandatory, with the Swagger page: every SaaS ships them in v1
without the owner having to ask, and the plans say what each includes.
Checked against the
MCP specification 2026-07-28 and current API practice in December 2026.

## One contract, three doors

- The web client, the public API and the MCP server call **the same service
  layer** with the same permission checks (`PlanPolicy`, the reader's
  scope). The public API is a stable, documented **subset** of the internal
  routes, under `/v1`; internal routes are never published as they are.
- The MCP tools call the service layer directly (same process, route `/mcp`
  or sub-domain `mcp.`), or the public API with a token issued for the MCP
  server. They never hold their own business logic.
- The OpenAPI 3.1 document is generated from the code (the stack file says
  how), versioned in the repository, published on a docs page, and diffed in
  CI: a breaking change fails the gate.

## Public REST API, v1

- **Keys**: `<brand>_<type>_<random>` with a checksum so secret scanners
  catch them; hashed at rest, shown once, per workspace, with scopes
  (`read`, `write`, per feature); two keys may coexist for rotation; last
  used date shown. The Settings "API" section creates, names and revokes
  them and shows usage against the plan's quota (`account-settings.md`).
- **Rate limit**: per key and per workspace, `429` with `Retry-After`; the
  `RateLimit` headers are an IETF draft, emit them but say so in the docs.
- **Idempotency**: `Idempotency-Key` accepted on every POST, response kept
  about 24 h, `422` when the key is reused with another body (IETF draft,
  established practice). This is also the house concurrency rule
  (`architecture.md`).
- **Pagination** by opaque cursor (`limit`, `starting_after`,
  `next_cursor`), never by offset.
- **Errors**: RFC 9457 problem details with a stable machine `code`.
- **Webhooks**: Standard Webhooks format (HMAC signature, timestamp, event
  id), retries with backoff, events versioned with the API, a delivery log
  the user can read in Settings.
- **Docs**: a Swagger UI page (or the stack's equivalent: Scalar on
  ASP.NET Core) served from the generated OpenAPI document at `/docs`,
  public, limited to the `/v1` routes, with "Authorize" taking an API key
  so a reader can try a call; plus a quick start that works by copy and
  paste with a test key. A gate checks that the page loads and that every
  `/v1` route appears in it. Generated SDKs, date-based versioning and OAuth for
  third-party apps wait for a paying customer who asks.

## MCP server, v1

- **Protocol**: version 2026-07-28, stateless Streamable HTTP (no
  `initialize`, no session id; `server/discover` implemented); stdio is for
  local tooling only.
- **Authorization**: the server is an OAuth 2.1 resource: Protected
  Resource Metadata (RFC 9728), resource indicators (RFC 8707, audience
  checked), PKCE, issuer check, Client ID Metadata Documents for client
  registration (Dynamic Client Registration is deprecated). A bearer API key
  is accepted too, for scripts and CI; the connector directories expect
  OAuth for per-user connections.
- **Tools, not resources**: a few coarse tools, read and write separated
  (an `api_request` catch-all is refused by the directories), each with
  `title`, `readOnlyHint` or `destructiveHint`, a narrow description with no
  instruction to the model, actionable errors, bounded output. v1 ships the
  read tools of each feature; write tools come with `destructiveHint` and a
  confirmation in the client.
- **Scopes**: minimal read set, elevation through `403 insufficient_scope`
  naming the scope; no wildcard.
- **Tenancy**: user and workspace come from the verified token, never from
  an argument; any handle is bound server-side to `<user_id>:<handle>`.
- **Security**: no token passthrough (never relay the received token
  downstream), per-client consent against the confused deputy, SSRF guards
  on OAuth and CIMD discovery, tool results treated as untrusted data.
- **Observability**: `traceparent` in `_meta`, deterministic `tools/list`,
  own rate limits, logs to OpenTelemetry (MCP logging is deprecated).
- **Directories**: a listing in the Claude connectors directory and ChatGPT
  apps waits for the write tools; both require remote HTTPS, OAuth and
  annotations.

## Tests

- Contract tests generated from the OpenAPI document (Schemathesis or
  equivalent), run in the gate; the diff of the document in CI.
- MCP: the Inspector in CLI mode in the gate (every tool called once), the
  official conformance suite where stable, and automated tests for tenant
  isolation (token A against data B), refused audience, `insufficient_scope`,
  and destructive tools hidden without their scope.
- Protection tests of `quality-bar.md` cover the API routes and the tools
  like any controller.

## SDKs per stack

| stack | REST contract | MCP SDK |
| --- | --- | --- |
| Java / Spring | springdoc-openapi | Spring AI MCP (Java SDK, tier 2, 2026-07-28 transports in Spring AI 2.1+) |
| ASP.NET Core | Microsoft.AspNetCore.OpenApi | `ModelContextProtocol` NuGet (tier 1) |
| Django | drf-spectacular or django-ninja | `mcp` Python SDK (tier 1) |
| Laravel PHP | Scramble | `mcp/sdk` (Symfony php-sdk, still experimental: an ADR before relying on it) |
| Laravel Rust | none official: hand-written OpenAPI, diffed | `rmcp` (tier 1) |
| Next.js (API routes) | hand-written or zod-to-openapi | `@modelcontextprotocol/sdk` (tier 1) |

## Traps that cost a round

- Publishing the internal routes as the public API: every refactor of a
  screen breaks a customer.
- A tool that takes `workspace_id` as an argument.
- A write tool without `destructiveHint`: rejected by the directories and
  dangerous in an agent.
- Business logic in the MCP server or in the API facade instead of the
  service layer.
