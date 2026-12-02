---
title: Work files per branch and a log of one file per entry
topic: decision
sources:
  - mae, decision card 2026-12-02 ("Work files + per-entry log")
  - Sun-flow/memory-bank-prompt, v5.4 (sections 4.7, 4.8, and "Size" in 5)
updated: 2026-12-02
status: stable
---

# Work files per branch and a log of one file per entry

## Summary

**Decision (2026-12-02):** mae chose "Work files + per-entry log" after
comparing `context/` with the current memory bank prompt (v5.4, in
`Sun-flow/memory-bank-prompt`). The shared "Now" block in todo.md is replaced
by a work file per branch in [../work/](../work/), and the README's ingestion
log table by one file per entry in [../log/](../log/). This reverses two
items that
[2026-11-20-keep-context-adopt-memory-bank-ideas.md](2026-11-20-keep-context-adopt-memory-bank-ideas.md)
left out.

## Details

**Why:** that note skipped work files because "one or two sessions at a time"
was expected. Phase 5 ran three section branches in parallel (PRs #11, #12,
#13), and every merge conflicted on the "Now" block, which each branch
rewrote; the README's ingestion log is a shared table with the same risk.
Separate files do not conflict. v5.4 already prescribes both: a work file per
branch (4.7), a log entry per merged piece of work (4.8), and "Never keep a
list of them" (Size).

**What changed:**

| Before | Now |
| --- | --- |
| "Now" block in todo.md, rewritten by every branch | Your branch's file in [../work/](../work/); the plan's checkboxes in [../todo.md](../todo.md) show what is done and next |
| Ingestion log table in README.md | One entry per file in [../log/](../log/); the old table is kept in the first entry |
| "How the sections are added" and "Tried and ruled out" in the "Now" block | "Building `index.html`" in [../setup.md](../setup.md) |
| check.py warned when the "Now" block was older than the last commit | check.py checks work file and log entry names, warns about a work file left on `main`, and lists each unmerged branch with the goal from its work file |

**Still left out:** separate `status.md` and `notes.md`, word limits, and
reconcile passes, for the reasons in the 2026-11-20 note.
