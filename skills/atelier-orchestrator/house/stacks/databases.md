# Databases: which one, and the rules they share

The rules of each engine are in `postgres.md`, `sqlite.md` and `mongodb.md`.
This page says which to choose and what holds for all three, indexes
included, because that is where generated schemas go wrong most.

One database per product. Postgres by default; SQLite and MongoDB when
the product's shape says so, by an intake answer written in `CLAUDE.md`.
A second datastore (a cache, a search index, a queue) is an ADR that shows
the first one cannot do the job.

## Which one

| product | database | why |
| --- | --- | --- |
| a SaaS with accounts, plans and relations between things | **Postgres** | constraints, transactions, row-level filtering, JSONB for the flexible part, every stack supports it first |
| one deployable on one machine, a desktop or local-first tool, a prototype, an internal tool with few writers | **SQLite** | one file, no server, fast, backed up by copying; writes serialise, which is fine for one process |
| documents of varying shape that are read whole, event streams, a product whose entities have no relations that need to be enforced | **MongoDB** | the document is the unit; schema varies per document; horizontal scale when needed |

Not a reason to choose MongoDB: "the schema will change". Postgres migrations
and JSONB columns handle that. Not a reason to choose SQLite: "it is
simpler" for a multi-user SaaS; a second process writing breaks it.

## Rules that hold in all three

- **A migration tool and versioned migrations**, even for MongoDB
  (`migrate-mongo`, Mongock) and SQLite: indexes, renames and backfills are
  code, not a command run by hand.
- **An identifier on every record** that the application controls
  (UUIDv7 or ULID: sortable, no sequence to coordinate). Natural keys as
  unique constraints or indexes.
- **Times in UTC**, stored as timestamp with zone (Postgres), ISO-8601
  text or integer (SQLite), `Date` (MongoDB), formatted for the reader on
  the way out.
- **The application's role holds only its grants**; what must not leave
  the system is not readable by that role (Postgres roles, MongoDB
  roles; for SQLite the file's permissions and a separate file for what
  the application must not read).
- **A per-reader filter in the data layer**, never only in the screen
  (`architecture.md`, entitlements).
- **Tests on the same engine as production.** Not H2 for Postgres, not an
  in-memory fake for MongoDB; Testcontainers (Postgres, Mongo) or a
  temporary file (SQLite). One database or file per test process
  (`test-speed.md`).
- **Backups tested by a restore**, written in `operations` of the project's
  bible, before the first real account exists.

## Indexes: the rule for every engine

Coding agents over-index. A review of thirty agent-written Postgres
schemas found an index added for every query filter, without a look at
the indexes already there: sixteen indexes on a table that needed seven,
and 1.8 times the write-ahead log for the same inserts. The agents added
indexes readily and almost never proposed removing one. Every index is
paid on every insert, update and delete, forever; a read it speeds up is
paid once per query that uses it.

- **An index exists because a query in the code needs it**, and the
  migration that creates it names that query (a comment or the commit
  message). No index "in case".
- **Before adding, read what is there.** A new compound index often
  replaces two single ones; a single-column index whose column leads an
  existing compound index is redundant.
- **Proof on data.** `EXPLAIN` (or the engine's equivalent) over a seeded
  table of realistic size, before and after; the plan goes in the slice's
  notes. An index that does not change the plan is dropped before it is
  committed.
- **Budget per table**: the primary key, the unique constraints and the
  foreign keys that are queried, then at most three or four more on a
  table that is written often. Beyond that, the brief says why, and the
  owner sees the list.
- **Candidates are not indexes**: a boolean or a status column alone (a
  partial index on the rare value, if anything), a column that is never in
  a `WHERE`, `JOIN`, `ORDER BY` or uniqueness rule, a table of a few
  hundred rows.
- **Unused indexes are removed.** Each engine has a counter
  (`pg_stat_user_indexes`, `$indexStats`, nothing in SQLite: read the
  plans); at the retrospective of a batch, an index with no scan over the
  batch and no constraint behind it is dropped in a migration.
- **Creating is a migration with the engine's non-blocking form**
  (`CREATE INDEX CONCURRENTLY`, MongoDB's background build; SQLite locks
  briefly and that is accepted).

The hostile code judge checks the index list of every migration against
these points. "The index is well-formed" is not a defence; the cost is
cumulative.

