# Work files

One file per branch in flight, so parallel sessions never edit the same lines
to hand work over. The project-wide plan stays in the checkboxes of
[../todo.md](../todo.md); this folder holds what only one branch knows.

## Rules

- **Name:** the branch name with every character other than a letter, digit,
  `.`, `_` or `-` written as `-`. The branch `claude/project-thread-ab12cd`
  gets `claude-project-thread-ab12cd.md`.
- **Claim:** add the file in the branch's first commit and push it, so other
  sessions see the work is taken. Skip this only for a small change that
  reaches its pull request in the same session.
- **Only its own branch edits it.** Another session's work file is that
  session's notes, not fact: check it against its branch.
- **Close:** in the branch's closing commit, delete the work file and add a
  log entry in [../log/](../log/). A merged work file on `main` means
  someone forgot; `check.py` warns about it.
- Keep it short (about 300 words). Lasting facts go to their home in
  "Where things go" in [../setup.md](../setup.md), not here.

## Format

```markdown
# <The goal, in words a stranger understands>

Branch: `<branch>` · PR: #<n> or none yet

- **State:** what is done on this branch and what is half-finished, with paths.
- **Next action:** the very next step.
- **Tried and ruled out:** what did not work, so nobody repeats it.
- **Waiting on mae:** questions or merges, or "nothing".
- **Last verified:** the command, its result, and the date (UTC).
```

`check.py` prints the first line of the work file on every unmerged branch,
so make that line say what the work is.
