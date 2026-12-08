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
- Enumerations as a lookup table or a `CHECK`, not a Postgres `enum` (a
  value can be renamed since 10, but never removed).
- Version: 18 at least for a new base (19 was released in November 2026;
  take it after its first minor).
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
- **HOT updates**: an update that touches no indexed column and finds room
  in the page writes no index at all. Watch `n_tup_hot_upd` against
  `n_tup_upd` on the hot tables; `fillfactor` under 100 on tables updated
  often; and no index on a column that changes often without a proven
  read.
- **Finding the dead ones**: `pg_stat_user_indexes` where `idx_scan = 0`
  and not `indisunique`, over a window that includes the replicas and a
  full business cycle; `last_idx_scan` (16+) says when it was last used,
  `stats_reset` (19) when the window started. Drop with `DROP INDEX
  CONCURRENTLY`. Duplicate indexes (same leading columns) are found with
  the catalogue query from the Postgres wiki and reviewed by a person.
- **Create with `CREATE INDEX CONCURRENTLY`** in its own migration (no
  transaction); the migration tool must support it (Flyway: a
  non-transactional migration and `postgresql.transactional.lock=false`,
  Alembic `autocommit_block`, EF Core `migrationBuilder.Sql` with
  `suppressTransaction` or Npgsql's `IsCreatedConcurrently()`, checking
  the generated script leaves the transaction). A failed concurrent build
  leaves an invalid index (`NOT indisvalid`) that costs every write: drop
  it concurrently and rerun.
- **`EXPLAIN (ANALYZE, WAL)` on every list endpoint** over seeded data of
  realistic size before the slice closes (18 includes `BUFFERS` by
  default); the plan in the notes, the write cost next to it.

## Settings the application sets

- `statement_timeout` and `idle_in_transaction_session_timeout` on the
  application's role, so a forgotten transaction cannot hold a lock; a
  short `lock_timeout` with a retry on every DDL migration, so a migration
  waits behind a long query instead of queueing every request behind
  itself.
- Constraints on live tables are added `NOT VALID` then `VALIDATE
  CONSTRAINT` (18: `NOT NULL NOT VALID` too), so the table is not locked
  for the scan.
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
  fix, or one `REPACK CONCURRENTLY` (native in 19; `pg_repack` before),
  with the reason.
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
