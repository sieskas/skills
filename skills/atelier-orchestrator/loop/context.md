# Context: what a session carries, and for how long

A session's window is a budget, not a store. It degrades long before it is
full: a model with 300 k tokens of diffs, gate output and old screenshots
answers worse than the same model with 40 k tokens of what matters. The
structure of the pack (one session per role, one judge per page, briefs by
pointers, state on disk) keeps contexts apart. This page says what goes
into each one, when a session is renewed, and what it leaves behind.

## What enters a context

- **Briefs point, they do not retype.** `docs/house/`, the grid, `STATE.md`,
  the round file. A brief over about sixty lines is carrying something that
  belongs in a file.
- **The orchestrator reads conclusions, not output.** A session reports in
  ten lines or fewer: what is done, the commit, what is not done, what it
  could not check. Gate output, screenshots and measurement JSON stay on
  disk; the report names the path. The orchestrator opens a file when it
  verifies a claim, and only that file.
- **Subagents of the orchestrator read, then return a conclusion** (a few
  hundred tokens: the answer, the paths, the one thing that surprised). They
  never return a file's contents. Chains stop at one level: a subagent does
  not spawn one.
- **The stable part first.** Role, house pointers, grid, then this round's
  pages. The cached prefix is reused and the variable part stays at the
  end, where attention is best.

## When a session is renewed

Compaction forced by a full window loses detail by design: it happens when
the window is full, not when the work is at a boundary, and it chooses what
to keep without knowing what the next step needs. Renew on purpose
instead, at a boundary where the work is written down:

| session | renew when | boundary |
| --- | --- | --- |
| builder | after two rounds of fixes on the same slice, or when it rereads the same files it already changed | gates green, commit made, handoff written |
| orchestrator | after a full round, or when it starts to re-derive what `STATE.md` already says | `round-N.md` and `STATE.md` updated |
| judge | never; one page, one round, one session | the round file |
| measurer, reader | never; one run each | their output file |

The sign in every case is the same: the session asks or re-reads what it
has already settled. Then it is cheaper to start a new session from the
files than to keep paying for the old window.

## Handoff: what a session leaves behind

`STATE.md` says where the work stands. The handoff says what was learned,
so the next session does not walk into the same walls. A session writes it
before it closes, in `handoffs/<session-name>.md`, and the brief of its
replacement points to it. Four parts, each a few lines:

```markdown
# Handoff: <session name>, <date>

## Conclusion
What is done, on which commit, and what is not.

## Evidence
Paths: the gate log, the round file, the screenshots that prove the claims.

## Open questions
What was not decided, and who must decide it.

## Invalidated paths
What was tried and did not work, with the reason, so it is not tried again.
```

An approach that failed goes under invalidated paths even when the session
found a better one; the next builder will think of the same first idea.

## After a compaction

A session that notices its context was compacted (the harness says so, or
it finds it cannot recall the brief) rereads, before anything else: the
brief, the top of `STATE.md`, its own last `STATE.md` lines, and
`house/quality-bar.md`. It does not trust its memory of a gate it does not
see in the log.

## What this costs

Writing a handoff takes a session five minutes at the end. A renewed
builder spends ten minutes reading. A builder in its fourth round on a
compacted window loses more than that on every gate, and the orchestrator
cannot tell what it forgot.
