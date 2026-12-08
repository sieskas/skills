# Postgres

The default database. The rules shared with the other engines, the index
rule first, are in `databases.md`.

## Schema

- Foreign keys with a decided delete rule on every relation; `NOT NULL` by
  default; `CHECK` for invariants the database can hold; `GENERATED ALWAYS
  AS IDENTITY` rather than `serial`.
- Types: `timestamptz` (never `timestamp`), `text` (no `varchar(n)` unless
  the limit is a rule, then a `CHECK`), `numeric` for money, `uuid` for ids
  (`uuidv7()` from Postgres 18, `gen_random_uuid()` before, or the
  application's UUIDv7), `jsonb` for the flexible part, `boolean` not
  `char(1)`. The wiki page "Don't Do This" is the reference for the rest.
- Enumerations as a lookup table or a `CHECK`, not a Postgres `enum`
  (renaming and removing values is painful).
- Row-level security when more than one tenant shares tables and the
  stack sets the reader on the connection (`SET LOCAL app.account_id`);
  otherwise the filter in the data layer, tested as each plan.
- The application's role: `SELECT`, `INSERT`, `UPDATE`, `DELETE` on its
  tables, nothing on what it must not read, no `SUPERUSER`, no `CREATE`
  outside migrations, which run with their own role.

## Indexes

`databases.md` says the rule. In Postgres terms:

- **Foreign keys are not indexed automatically.** Index the ones that are
  joined or that cascade deletes; leave the others.
- **B-tree by default**; GIN for `jsonb` containment, arrays and full-text;
  `pg_trgm` GIN for `LIKE '%x%'`; BRIN for huge append-only tables ordered
  by time. Nothing else without an `EXPLAIN` that asks for it.
- **Compound over several single**: columns in the order of equality,
  then sort, then range. Index-only scans when the query reads only the
  indexed columns (`INCLUDE` for the extra ones).
- **Partial indexes** for the rare state (`WHERE status = 'open'`) instead
  of an index on `status`.
- **Unique indexes are constraints**; they stay even with zero scans.
- **Finding the dead ones**: `pg_stat_user_indexes` where `idx_scan = 0`
  and not `indisunique`, over a window that includes the replicas and a
  full business cycle; `last_idx_scan` (Postgres 16+) says when it was
  last used. Drop with `DROP INDEX CONCURRENTLY`. Duplicate indexes (same
  leading columns) are found with the catalogue query from the Postgres
  wiki and reviewed by a person.
- **Create with `CREATE INDEX CONCURRENTLY`** in its own migration
  (no transaction); the migration tool must support it (Flyway: a
  non-transactional migration, Alembic `autocommit_block`, EF Core
  `migrationBuilder.Sql` with `suppressTransaction`).
- **`EXPLAIN (ANALYZE, BUFFERS)` on every list endpoint** over seeded data
  of realistic size before the slice closes; the plan in the notes.

## Settings the application sets

- `statement_timeout` and `idle_in_transaction_session_timeout` on the
  application's role, so a forgotten transaction cannot hold a lock.
- Connection pool sized from the budget: processes times per-process pool
  under `max_connections`; PgBouncer in transaction mode when several
  instances run.
- `pg_stat_statements` on everywhere, read at the retrospective: the ten
  heaviest statements of the batch are in the round file.
- `log_min_duration_statement` at a value that catches the slow ones
  locally (200 ms).

## Operations

- Backups with `pg_dump` for small products, continuous archiving
  (WAL-G, pgBackRest) when the product has paying accounts; a restore is
  tested before the first real account exists and written in the bible.
- Major version upgrades by logical replication or `pg_upgrade`, rehearsed
  on a copy.
- `VACUUM` is autovacuum's job; a table that bloats has a write pattern to
  fix, or `pg_repack` once, with the reason.
- Extensions by ADR: `pg_trgm` before a search engine, `pgvector` before a
  vector database, `pg_cron` before a scheduler service.

## Traps that cost a round

- `timestamp without time zone` with "we store UTC": the first client in
  another zone proves otherwise.
- An index on every foreign key by reflex: half of them are never joined.
- `SELECT *` in a list endpoint, then an index that cannot be index-only.
- `NOT IN (subquery)` with nullable columns: no rows, no error.
- `CREATE INDEX` without `CONCURRENTLY` on a live table: writes blocked
  for the duration.
- A migration that adds a column with a volatile default on a large table
  (a rewrite); add nullable, backfill in batches, then set the default.
