# Work files per branch and a log of one file per entry

2026-12-02, Claude Code in the cloud. Branch `claude/project-thread-shkbtt`.

- **Input:** mae asked whether the memory bank prompt (now in
  `Sun-flow/memory-bank-prompt`, v5.4) offers anything `context/` lacks, and
  chose "Work files + per-entry log".
- **Changed:** the "Now" block in todo.md became a fixed pointer to where the
  state lives; added [../work/](../work/) and [../log/](../log/) with their
  rules; moved the README's ingestion log and the last handoff into the first
  log entry; moved the build conventions and the ruled-out list into
  "Building `index.html`" in setup.md; rewrote the session routine, "Where
  things go", and the root `AGENTS.md`; check.py now checks entry names and
  lists each unmerged branch's goal. Decision:
  [../decisions/2026-12-02-work-files-and-per-entry-log.md](../decisions/2026-12-02-work-files-and-per-entry-log.md).
- **Verified:** `python3 context/check.py` printed "0 failed"; the new checks
  were tried on a scratch copy with a bad log name, a work file without a
  goal line, and a branch with neither; `node --test` passed.
- **Open:** an unmerged branch that still rewrites the old "Now" block will
  conflict on todo.md once; keep this branch's version and move its handoff
  into a log entry.
