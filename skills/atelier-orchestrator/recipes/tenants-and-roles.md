# Recipe: tenants, the vendor's superadmin and the tenant's admin

Two levels of administration, never mixed: the **superadmin** on the
vendor's side manages the customers; the **owner or admin** of a tenant
manages their company's users, roles and permissions. Distilled from the
house's Relayo product (Postgres row-level security, December 2026); what
Relayo only planned is marked *intended*.

## Isolation by the database (proven)

- A `tenant` table (slug, plan, settings); every tenant-scoped table has a
  `tenant_id` with a default from `current_tenant_id()`, a forced
  row-level-security policy in `USING` and `WITH CHECK`, and composite
  foreign keys `(tenant_id, id)` so a row cannot reference another tenant's.
- The tenant is set at the start of each transaction from the verified
  token, by the transaction manager, never by a request parameter. The
  application's database role has no `BYPASSRLS`.
- Lookups that have no tenant yet (sign-in, refresh, invitation) go through
  SQL functions owned by a separate no-login role.
- **The isolation suite** tries, on every non-global table: a read, an
  update, an insert and a cross reference from another tenant, a query with
  no tenant set, and a leak between two transactions on the same
  connection; it checks that every table is in `FORCE` mode. One Gherkin
  `*_isolation.feature` per feature repeats it at the API level.

## Roles and permissions inside a tenant (proven)

- `role` (with a nullable `system_role`), a global `permission` list,
  `role_permission`, `user_role`. Three system roles created for every
  tenant (`ADMIN`, and two business roles of the product), read-only;
  custom roles are free.
- **The code tests permissions, never role names**, and re-reads them from
  the database on each request, not from the token.
- **No escalation**: nobody grants a permission they do not hold
  (`requireGrantable`), on role creation and edit, on assignment and on
  invitation. **At least one active admin** remains (`LAST_ADMINISTRATOR`).
- A new permission ships with the migration that grants it to the existing
  system roles.
- Settings "Team": a Users tab (invite, roles, deactivate) and a Roles tab
  (permission matrix, custom roles), labels from i18n.
- **The plan bounds what an admin can grant** (seats, roles, modules):
  Relayo has the column and does not read it, do it from the start.

## The vendor's superadmin

- **Proven (schema)**: `platform_account` with role `SUPER_ADMIN` outside
  every tenant; `support_access` rows with a reason, an expiry and an end,
  so support access to a tenant is time-boxed. RLS makes
  `platform_account` unreachable and `support_access` read-only from the
  tenant application.
- **Intended, to prescribe**: a separate back-office with its own sign-in
  (own route, own session, hardware second factor), listing the tenants
  with plan, status, seats, usage and spend; actions: create, change plan,
  suspend and reinstate (a suspended tenant's users see a designed page,
  its API keys answer `403`), extend quotas; support access to a tenant
  **read-only, with a reason and a duration**, every access logged and
  visible to the tenant's admin in Settings. No impersonation that writes.
- The superadmin never edits a tenant's data directly; a correction goes
  through a migration or a documented tool with an audit line.

## Tests

- The isolation suite above, in the gate.
- Protection tests as each role and as a user of another tenant on every
  route (`quality-bar.md`).
- Escalation tests: a role cannot gain a permission its editor lacks; the
  last admin cannot be removed.
- Back-office: a tenant user cannot reach it; a support access past its
  expiry is refused; every access leaves its audit line.

## Traps that cost a round

- A tenant id taken from the request body or the URL instead of the token.
- A `WHERE tenant_id = ?` in code as the only isolation: RLS is the rule,
  the clause is a courtesy.
- A superadmin who signs in through the tenant application.
- Permissions cached in the token: a revoked right survives until expiry.
