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

Coding agents over-index. Radim Marek's audit of thirty agent-written
Postgres schemas (boringSQL, September 2026: four models, 838 indexes
read) found an index added for every query filter, without a look at the
indexes already there. In the measured case, a helpdesk `tickets` table,
the agents put fifteen secondary indexes where the hand-written schema
had seven, and the same updates wrote up to 1.8 times the write-ahead log.
The agents added indexes readily and almost never proposed removing one.
Every index is paid on every insert, on every update that touches an
indexed column or cannot stay HOT, and on every delete, forever; a read it
speeds up is paid once per query that uses it.

- **An index exists for an access path the code uses**, shared by every
  query with that prefix, and the migration that creates it names those
  queries (a comment or the commit message). Not one index per query:
  that is the habit being corrected. No index "in case".
- **Before adding, read what is there.** A new compound index often
  replaces two single ones; a single-column index whose column leads an
  existing compound index is redundant (Postgres 18's skip scan can also
  use a compound index without equality on its first column: check the
  plan before calling one redundant).
- **Proof on both sides.** The read: `EXPLAIN` (or the engine's
  equivalent) over a seeded table of realistic size, before and after.
  The write: the cost of the updates and inserts with and without it
  (`EXPLAIN (ANALYZE, WAL)` in Postgres). Both plans go in the slice's
  notes. An index that does not change the read plan is dropped before it
  is committed.
- **Budget per table, from its writes.** The primary key, the unique
  constraints and the foreign keys that are joined; then as few as the
  access paths need. A table written often carries few (each index costs
  every write and defeats HOT updates on its columns); a table mostly
  read may carry more. In Postgres, around fifteen relations on one hot
  table hits the lock manager's fast path and shows as contention. The
  brief says the number, and the owner sees the list.
- **Not on a column that changes often** unless the read is proven: it
  turns every update into an index write.
- **Candidates are not indexes**: a boolean or a status column alone (a
  partial index on the rare value, if anything), a column that is never in
  a `WHERE`, `JOIN`, `ORDER BY` or uniqueness rule, a table of a few
  hundred rows.
- **Unused indexes are removed, carefully.** Each engine has a counter
  (`pg_stat_user_indexes`, `$indexStats`; nothing in SQLite: read the
  plans). The window must be long enough (a full business cycle, the
  replicas included, counters not reset meanwhile) and unique or
  constraint-backing indexes stay whatever the counter says. At the
  retrospective of a batch, what qualifies is dropped in a migration.
- **Creating is a migration with the engine's non-blocking form**
  (`CREATE INDEX CONCURRENTLY`; MongoDB's build is optimised by default
  since 4.2, the `background` option is ignored; SQLite locks briefly and
  that is accepted).

The hostile code judge checks the index list of every migration against
these points. "The index is well-formed" is not a defence; the cost is
cumulative.

