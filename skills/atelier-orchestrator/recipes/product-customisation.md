# Recipe: customising a product without touching its core

Three mechanisms let a customer shape the product by configuration, and
let the house ship one product to many customers: fixed and dynamic
properties, system events with data-driven automations, and feature
modules the tenant's admin switches on and off. Distilled from the house's
Relayo product (Kotlin, Spring, Postgres, December 2026): what is marked
*proven* runs there with tests; what is marked *intended* is its plan.

## Properties: fixed in code, dynamic in a catalogue (proven)

- **Fixed properties are code.** A versioned registry object lists them in
  ordered groups: key, type, labels per language, required or not, who
  writes, mobile display. Their values are typed columns of the entity.
  A test compares the registry with the reserved keys listed in SQL.
- **Dynamic properties are a catalogue per tenant**, in three tables:
  - the **definition** (key and type immutable once created, bounds,
    options with immutable keys for `SELECT`);
  - the **placement** on a template (the task type, the record type):
    section, requirement (`NEVER`, `ALWAYS`, `BEFORE_STATE <state>`),
    default value, mobile display;
  - the **access per role**: `NONE`, `READ`, `WRITE` per field and per
    section (a role absent from the list means `WRITE`).
- **Values live in a `jsonb` column on the entity**, keyed by the field key,
  bounded in size (64 KB), not in an entity-attribute-value table. Known
  cost: no typed filter or report in SQL on those values; a field that
  must be filtered or reported on becomes a fixed property.
- **Eleven types** cover the need: text, textarea, integer, decimal,
  currency in cents, boolean, date, datetime, phone, e-mail, select. Add a
  type only with an ADR.
- **One validation** normalises and checks a value, re-reads a stored value
  with the same rules, applies the fixed rules then the custom ones, and
  takes the target state of a transition into account; the SQL `CHECK`
  constraints and composite foreign keys repeat the invariants.
- **One API**: the catalogue (`/custom-fields`), the template's form
  replaced as a whole (`PUT /<template>/{id}/fields`), a copy from another
  template, and "my view" (`/mine`) computed for the signed-in roles. The
  form is one ordered list of groups where each field carries
  `origin: SYSTEM | CUSTOM`, so the client renders both families with one
  component.
- A tenant may add custom fields under a system group (the group's tail),
  never modify a system field. Nothing is deleted: a field is archived and
  can be restored. One version per aggregate.
- Start with the catalogue from day one: moving from per-template copies to
  a catalogue later cost Relayo a migration round.
- Tests: domain tests on validation and access, a migration test, and
  Gherkin scenarios for the catalogue, the access per role and the
  isolation between tenants.

## System events and automations

- **Proven**: every mutation of an aggregate writes, in the same
  transaction, an append-only event row (`<entity>_event`: a closed kind
  such as `CREATED`, `STATE_CHANGED`, `FIELDS_CHANGED` with the keys only,
  the actor, JSON details without restricted data). The application role
  has `SELECT` and `INSERT` only on that table. It feeds the history shown
  to users.
- **Proven**: the product's logic reads only fixed **categories** (`DRAFT`,
  `ACTIVE`, `DONE`, `ARCHIVED`), never the names a tenant gives its states.
  A tenant configures its workflow (2 to 30 states, transitions allowed per
  role), the fields required before a state, and the template's rules
  (signature, photo, "customer absent returns to state X") as data.
- **Intended**, to prescribe for a new product that needs it: an outbox
  relay publishes the events on a bus; customer-specific behaviour is a
  rule `trigger / condition / action` stored as data (conditions in CEL,
  scripts isolated and versioned in the database), run by a separate worker;
  outgoing actions are signed webhooks (Standard Webhooks,
  `public-api-and-mcp.md`), e-mail, SMS, a delayed reminder through a
  batch worker. The core is never edited for one customer.
- Trap: a `CHECK` that lists the event kinds must be rewritten at each new
  kind; prefer a reference table or a test against the enum.

## Feature modules the admin switches (proven)

- A module is a code of a closed enum. Each tenant has one row per known
  module: `enabled`, `billing_mode`, `monthly_spend_cap_cents`. The domain
  keeps three sets: **available** (built), **required** (cannot be turned
  off, `MODULE_REQUIRED`), **default** (on at sign-up). A module listed but
  not built shows "coming soon".
- `PUT /company/modules/{code}` behind a dedicated permission
  (`MODULE_MANAGE`); the answer gives, per module, enabled, available,
  required; `/me` exposes the active modules.
- **Server guard**: every endpoint of a module calls `requireModule(code)`,
  which reads the state in the database on each request (never from the
  token) and answers `403 MODULE_DISABLED` whatever the permissions. Side
  effects degrade cleanly (a conflict check runs only if its module is on).
  Make the guard an annotation or an interceptor from the start: Relayo's
  manual call in each service is its known debt.
- **Client**: a route and a menu entry appear only if module **and**
  permission; one function decides both.
- **Admin screen**: a list of switches in Settings, with "always on" for a
  required module, "coming soon" for an unbuilt one, and the billing note.
- **Plan**: the plan bounds which modules may be enabled and the spend cap;
  Relayo has the columns but does not read them, do it from the start.
- Tests: an HTTP test and a Gherkin scenario for `MODULE_DISABLED`, front
  tests on navigation and routes, and a sabotage of the guard that must
  make a test fail.

## Traps that cost a round

- A property that needs a report, stored in `jsonb`.
- Product logic that compares a state name configured by a tenant.
- A module guard forgotten on one endpoint: the sabotage test exists for
  this.
- Deleting a field, a state or a module instead of archiving it.
