# MongoDB

For documents of varying shape read whole, event streams, entities
without relations the database must enforce. The shared rules, indexes
first, are in `databases.md`. The engine's own pages on schema design
anti-patterns and indexing are the reference.

## Schema anyway

- **JSON Schema validation on every collection** (`validator`,
  `validationLevel: strict`, `validationAction: error`), and the
  application's types (Spring Data documents, Mongoose schemas, Pydantic
  models) generated from or checked against it. "Schemaless" means the
  schema is in the code and unchecked; make it checked.
- **A `schemaVersion` field** in every document; a migration or a
  read-time upgrade handles the old versions, and the validator accepts
  the versions still present.
- Document design from the reads: embed what is read together, reference
  what is shared or grows without bound (an array that keeps growing is a
  separate collection: the "unbounded array" anti-pattern). Documents
  under a few hundred kilobytes; large payloads in object storage with a
  reference.
- Ids: the default `ObjectId` is sortable by time and fine; a UUID when
  the id crosses systems.
- Transactions for multi-document writes; they need a replica set, also
  locally (Testcontainers starts one).
- The application's user holds `readWrite` on its database, nothing on
  `admin`; what must not leave the system is in a database that user
  cannot read.

## Indexes

`databases.md` says the rule. In MongoDB terms:

- **Every query shape has one compound index**, fields in the ESR order:
  equality first, then sort, then range. One index serves several queries
  when they share a prefix; a single-field index on a field that leads a
  compound index is redundant.
- **Few indexes per collection.** The hard cap is 64; a collection with
  more than a handful is a collection that was indexed per query. Each
  insert updates every index, and the working set of indexes must fit in
  memory.
- **Proof by `explain("executionStats")`** on seeded data: `IXSCAN` with
  `totalKeysExamined` close to `nReturned`, no `COLLSCAN` on a product
  collection, no in-memory `SORT` stage on a frequent query.
- **Partial indexes** for the rare state, **TTL indexes** for data that
  expires, **unique** as constraints; text and wildcard indexes by ADR,
  they are expensive.
- **Unused indexes**: `$indexStats` on every node of the replica set
  (counters are per node), over a full business cycle; hide the index
  first (`hidden: true`, still maintained, no longer used) and measure,
  then drop.
- **Build in a migration**, with the version's non-blocking build; never
  by hand in a shell.

## Entitlements and reads

- The reader's scope is a field in the query of every repository method
  and in the index that serves it; never a post-filter in code. A test as
  each plan.
- Aggregation pipelines for reports, in one named function per report,
  with a test on a seeded set; `$lookup` is a join and costs like one:
  if a report needs several, the data is relational.
- Read and write concerns set on purpose (`majority` for what must not be
  lost), not left to the driver's default per environment.
- Change streams for events, not polling.

## Operations

- Backups with `mongodump` for small products, continuous backup (Atlas
  or Percona Backup) when there are paying accounts; a restore is tested
  before the first real account exists.
- The database is never exposed on a public interface; authentication on,
  TLS on, also locally in Compose so the configuration is the same.

## Traps that cost a round

- A validator added after the data: documents that fail it are already
  there; migrate first, then `strict`.
- Indexes per query, one field each, because the schema has "no joins":
  this is where the write cost goes.
- A growing array (comments on a post, events on an account) embedded
  until the document hits its limit.
- Transactions used to compensate a design that needed a relation:
  slower than the relational database would have been.
- Tests on an in-memory fake instead of a real replica set.
