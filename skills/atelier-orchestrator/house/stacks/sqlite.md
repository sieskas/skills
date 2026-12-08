# SQLite

For one deployable on one machine, a local-first or desktop tool, a
prototype, an internal tool with few writers. The shared rules, indexes
first, are in `databases.md`. The engine's own guidance is at sqlite.org
(query planner, WAL, STRICT tables).

## Settings at connection open

Set by the application, every connection, tested once:

- `PRAGMA journal_mode = WAL` (readers do not block the writer; never on
  a network file system), `PRAGMA synchronous = NORMAL` (consistent with
  WAL, but the last commits can be lost on a power cut: `FULL` when that
  is not acceptable), `PRAGMA foreign_keys = ON` (off by default: without
  it, foreign keys are decoration), `PRAGMA busy_timeout = 5000` (a
  writer waits instead of failing).
- Write transactions open with `BEGIN IMMEDIATE`: a deferred transaction
  that turns from read to write gets `SQLITE_BUSY` at once if another
  connection writes, and `busy_timeout` does not help it.
- `PRAGMA optimize` at close (or `optimize=0x10002` when a long-lived
  connection opens) instead of an occasional `ANALYZE`; `journal_size_limit`
  set, and a manual checkpoint if long reads starve the automatic ones.
- `PRAGMA temp_store = MEMORY` and a `cache_size` sized to the machine for
  a tool that queries a lot.
- Version 3.51.3 or newer (a WAL-reset corruption bug lived from 3.7.0 to
  3.51.2); 3.54 is current.

## Schema

- `STRICT` tables (3.37+): a column holds its declared type (`INT`,
  `INTEGER`, `REAL`, `TEXT`, `BLOB`, `ANY`) or the insert fails; dates as
  `TEXT` or `INTEGER` fit. Without `STRICT`, `CHECK (typeof(x) =
  'integer')` on the columns that matter.
- `INTEGER PRIMARY KEY` is the rowid, the cheapest key; a UUID key makes
  the table `WITHOUT ROWID` only when the average row is under a twentieth
  of a page (about 200 bytes for 4 KiB pages) and the key is the access
  path; `AUTOINCREMENT` is not allowed there.
- Dates as ISO-8601 text in UTC or as integer seconds; one convention per
  product, written in the stack's `CLAUDE.md`.
- `ALTER TABLE` is limited: a rename or type change is create new table,
  copy, drop, rename, in one migration, with `foreign_keys` off for its
  duration and `PRAGMA foreign_key_check` after.
- Migrations with the stack's tool (Flyway, Alembic, EF Core, Laravel,
  `sqlx migrate` all support SQLite); the version table in the file.

## Indexes

`databases.md` says the rule. In SQLite terms:

- The planner is cost-based and good; run `ANALYZE` on seeded data so it
  has statistics, and read `EXPLAIN QUERY PLAN` for every list query:
  `SEARCH` with the expected index, not `SCAN`, and no `USE TEMP B-TREE
  FOR ORDER BY` on a query that is sorted often (the index includes the
  sort columns).
- One compound index per access path, columns in the order equality, then
  sort or range; covering indexes (all read columns in the index) for the
  hot lists. An index that is a prefix of another is dropped: the docs say
  so.
- A table of a few thousand rows that is read whole does not need an
  index; the full scan is the cheapest plan and `EXPLAIN QUERY PLAN` will
  say so.
- No counter of unused indexes exists: the review of the index list is
  the gate. At each batch retrospective, every index is matched with the
  query that needs it; one without a query is dropped.
- Foreign key columns that are joined or cascade get an index; SQLite does
  not create one.

## One writer

- Writes serialise. One process writes; background work runs in that
  process or through a jobs table it polls. A second writing process is
  the end of SQLite for the product and the start of the ADR to Postgres;
  `SQLITE_BUSY` under load is the symptom.
- Keep transactions short; a long read transaction in WAL mode holds the
  log from being checkpointed.

## Backups and tests

- Backups with `VACUUM INTO 'file'` (a consistent snapshot into a file
  that does not exist yet) or the online backup API, or Litestream 0.5
  (LTX format, point-in-time restore) for continuous replication to object
  storage. Never copy an open database file.
- Tests: one file per worker in the temp folder, deleted after
  (`test-speed.md`); an in-memory database per connection is fine for
  unit tests of queries. The test runs the same pragmas as production.

## Traps that cost a round

- Foreign keys declared and `PRAGMA foreign_keys` never set: no
  constraint was ever enforced.
- Dates stored by two code paths in two formats; comparisons are then
  string comparisons.
- `WITHOUT ROWID` on a table with an `INTEGER PRIMARY KEY`: slower, for
  nothing.
- A web application with two workers on one SQLite file.
- Indexes copied from a Postgres design: the planner here is different,
  and a small table does not want them.
