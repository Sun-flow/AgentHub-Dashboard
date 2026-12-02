# Log

One file per piece of work that reached `main`, and per piece of new material
taken in. Separate files, so parallel branches never conflict on a shared
table. Find entries by name: `ls context/log/`. Nothing keeps a list of them.

## Rules

- **Name:** `<YYYY-MM-DD-HHMM>-<slug>.md`, the UTC time from
  `date -u +%Y-%m-%d-%H%M`, then lowercase words joined by dashes. `check.py`
  fails on any other name.
- **When:** in a branch's closing commit, together with deleting its work file
  in [../work/](../work/). Also when new material from mae or the client is
  distilled into `context/` (this replaced the README's ingestion log on
  2026-12-02).
- **Never edited once merged.** Entries are history, never instructions: the
  repo has moved on since each was written. Correct one only while its pull
  request is open.
- A lesson that could recur also goes in "Gotchas and preferences" in
  [../setup.md](../setup.md).

## Format

```markdown
# <What changed, as a title>

<YYYY-MM-DD>, <who and where>. PR #<n>, branch `<branch>`.

- **Input:** the material, request, or task (if any).
- **Changed:** what changed and why, with the files.
- **Verified:** the commands run and their results.
- **Open:** what was left for later, or "nothing".
```
