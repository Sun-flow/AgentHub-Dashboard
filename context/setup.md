# Setup and working rules

What a future agent needs to know before touching this repo. The reading order
is the "Start here" list in [README.md](README.md).

## Session routine

When you start:

1. Run `git fetch origin --prune` and work on a branch cut from the current
   `origin/main` (or continue an unmerged branch that covers your task). Never
   commit to `main`.
2. Read the files in the "Start here" list in [README.md](README.md).
3. From the repo root, run `python3 context/check.py` and read what it prints,
   including the unmerged branches it lists with their goals. If one covers
   the same work or the same section of `index.html`, read its work file
   (`git show <branch>:context/work/<file>`) and tell mae before starting. If
   the check fails on something you did not cause, fix it before starting; if
   the failure is the commit-order rule, stop and tell mae.
4. **Claim:** in your branch's first commit, add its work file in
   [work/](work/) and push it ([work/README.md](work/README.md) has the name
   and format). Skip this only for a small change that reaches its pull
   request in the same session.

While you work:

5. Write a fact down in the turn you learn it, in the place "Where things go"
   names. A session can end without warning.
6. Keep your work file current, and commit and push unfinished work to your
   branch. The next agent has no memory of this session, so anything not
   pushed is lost.

Before you stop:

7. If the work is not finished, bring your work file up to date (state, next
   action, what you tried, what waits on mae, last verified) and push.
8. If it is ready to merge: merge `origin/main` into the branch, tick what is
   finished in [todo.md](todo.md), and in one closing commit delete your work
   file and add a log entry in [log/](log/)
   ([log/README.md](log/README.md) has the name and format).
9. Run `python3 context/check.py` again, commit, push the branch, and open a
   pull request (or update the open one) that says what it changes and what
   is left. mae reviews and merges; do not merge it yourself.

## Repository

- GitHub: `Sun-flow/AgentHub-Dashboard`. Default branch: `main`.
- Created fresh, not forked from `4GeeksAcademy/html-hello` (allowed, see
  [decisions/2026-11-19-no-template-fork.md](decisions/2026-11-19-no-template-fork.md)).
- Nothing is committed straight to `main`, `context/` included. Every change
  goes on a branch and reaches `main` through a pull request that mae merges
  ([decisions/2026-11-19-repo-workflow.md](decisions/2026-11-19-repo-workflow.md)).
- `context/` holds planning material: Markdown plus the one script `check.py`.
- `AGENTS.md` and `CLAUDE.md` at the repo root are pointers that load
  [README.md](README.md) and [todo.md](todo.md) for agents. They hold no
  project facts. `CLAUDE.md` also carries a `## Testing` block that the
  testing kit's installer writes; leave its markers alone.
- `.claude/`, `.github/workflows/testing-kit.yml`, and `docs/testing/` are the
  testing kit (see Testing below). They are tooling, not a deliverable.
- The prototype will be a single `index.html` at the repo root (Q8).

## Rules that are easy to break

- **Commit order is graded.** `SPECS.md` must be committed, alone, before any
  `.html` file is ever committed. Do not add HTML (even a scratch file, even in
  `context/`, even on a branch) until that commit is on `main`. `SPECS.md`
  goes in its own pull request holding that one commit and nothing else, so the
  commit stays alone however the pull request is merged. Cut the build branch
  from `main` after that merge. `python3 context/check.py` fails if this is
  broken. Only mae can approve an exception.
- **No CSS files, no `style="..."` attributes.** Tailwind classes only. The
  single exception is the dark-variant `text/tailwindcss` block below.
- **Vanilla JS only.** No React, Vue, jQuery, npm build steps.
- **Hardcoded data only.** No `fetch`, no backend, even though AgentHub has one.
- **The brief wins.** If a Stitch design, a habit, or another note conflicts
  with [brief.md](brief.md), follow the brief.

## Which source wins

- **On what to build:** [brief.md](brief.md) first; then mae's decisions in
  [decisions/](decisions/), which fill gaps in the brief (the only approved
  departures from it are listed at the top of brief.md); then
  [definition-of-done.md](definition-of-done.md); then `SPECS.md`; then the
  checklists in [deliverables/](deliverables/). A Stitch design or a habit has
  no say.
- **On what exists and what is done:** git and the files themselves. If a note
  here says `SPECS.md` does not exist and `ls` shows it, the note is stale.
- When two sources disagree, correct the lower one in the same session and say
  so in your work file or log entry. Never change the brief to match
  another file.

## Tools

| Tool | Use | Notes |
| --- | --- | --- |
| Tailwind CSS via CDN | All styling | See dark mode setup below |
| Vanilla JS | All interactivity | Inline `<script>` or a linked `.js` file are both fine (`.js` files are not banned) |
| Google Stitch | Visual proposal from `SPECS.md` | Google web tool; needs a person or an agent with browser access |
| A local static server (optional) | Preview | `python3 -m http.server` from the repo root, or just open `index.html`. The template's Flask `server.py` is not needed |
| GitHub Codespaces or a local clone | Editing | Either is fine per the brief |

## Tailwind CDN and dark mode (decided: v4, Q11)

Load the Tailwind v4 browser CDN and switch dark mode from OS preference to a
class, so the toggle can control it:

```html
<script src="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4"></script>
<style type="text/tailwindcss">
  @custom-variant dark (&:where(.dark, .dark *));
</style>
```

That style block is the **only** CSS allowed in the page. It holds the one
variant line and nothing else; every other style is a utility class. The
toggle adds or removes the `dark` class on `<html>`. Because the prototype is a
single `index.html` (Q8), the class stays put while switching sections, which
satisfies "mode preserved between sections". Pin an exact v4 version in the
URL when writing `SPECS.md`.

## Testing

- Manual, in a browser, at desktop (~1280px) and tablet (~768px) widths. The
  script is in [deliverables/4-final-review.md](deliverables/4-final-review.md).
- Playwright with Chromium is available in cloud sessions if an agent wants to
  automate the same clicks.
- The testing kit (0.5.0, from `Sun-flow/claude-testing-toolkit`) is installed.
  Its rules load from `.claude/rules/testing.md`, its settings are in
  `.claude/testing-kit.json`, and the manual for people is
  `docs/testing/KIT-GUIDE.md`. The test command is Node's built-in runner
  (`node --test`, no `package.json`, no dependencies); it picks up files named
  `*.test.js` or kept in `tests/`. `tests/foundation.test.js` checks the
  constraints, the shell markup, and the store and derived values in
  `index.html`; it reads the script's `PURE` region, so keep that region free
  of DOM access.
- On every pull request, GitHub runs `python3 context/check.py`, the tests, and
  two gates that fail when a pull request weakens existing tests or changes
  the kit's own files. The second case needs the `allow-test-changes` label,
  which only mae adds.

## Where things go

Each kind of fact has one home. Other files link to it instead of repeating it.

| You have | Put it in | Also update |
| --- | --- | --- |
| New material from mae or the client (file, link, message) | The doc it belongs in, distilled. [brief.md](brief.md) only if it comes from the client's brief | A new entry in [log/](log/). Raw files may sit in `_raw/` while being worked on; remove them once synthesized (git history keeps them) |
| A new or changed requirement | [definition-of-done.md](definition-of-done.md) first | The affected checklist in [deliverables/](deliverables/) |
| A decision or answer from mae | A new note in [decisions/](decisions/), in mae's words, from the template | Move the question to Answered in [open-questions.md](open-questions.md); the DoD if a requirement changed. If it replaces an earlier decision, mark the old note `superseded by <file>` |
| A question only mae can answer | [open-questions.md](open-questions.md), with a proposed default | Your work file, if it blocks your work |
| Progress, half-finished work, what you tried | Your branch's file in [work/](work/) | Nothing else while the branch is open |
| A phase step finished | Its checkbox in [todo.md](todo.md), ticked in the commit that finishes it | — |
| Work that is ready to merge | A new entry in [log/](log/), in the closing commit that deletes the work file | — |
| A build convention, or an idea ruled out for good | "Building `index.html`" below | — |
| A trap, a tool quirk, or a preference of mae's | "Gotchas and preferences" below, dated | — |
| A new file or folder in `context/` | — | A README index row in the same commit |

## Building `index.html`

How the prototype is put together, so a new section or fix fits in. Moved
here from the old "Now" block in todo.md (2026-12-02).

- Each section owns two marked regions in `index.html`: its `<section>` in
  the markup (`SECTION n: …` comments) and `/* #region SECTION <id> */` in
  the script. A region sets `sections.<id>.render(body)` and adds its click
  handlers with `Object.assign(actions, { … })`, using the action names in
  SPECS 13.1.7. Two branches that touch different sections do not conflict.
- Shared code goes in COMPONENTS; anything a section adds there should be
  generic.
- Section tests (`tests/dashboard-users.test.js`,
  `tests/agents-skills.test.js`, `tests/contracts-errors.test.js`) render the
  sections outside a browser and check the markup and actions against the
  spec.

Ruled out, so nobody proposes them again: a card grid for agents (mae prefers
a table); sortable columns, Pause/Activate and "View errors" row actions; a
ring on a failing `<tr>` (an inset left bar on the first cell is used
instead); skill descriptions on the agent skill tiles (name and tier only,
AGT-3); everything in the Stitch "Reject" list, including web fonts and
Material Symbols; saving the Stitch export as `.html` (it would fail T1 and
T4); following the OS color preference for the default theme
(SPECS ignores it; dark is the default).

## Gotchas and preferences

Things learned while working that the brief and the files will not tell you.
Add an item in the turn you learn it, with the date. Remove it when it stops
being true.

- A cloud session's clone can be behind `origin/main`: on 2026-11-20 one
  started at the repo's first commit, seven commits back. Fetch before you
  read anything. (2026-11-20)
- Each session starts with no memory of earlier ones. Unpushed work is lost.
  (2026-11-20)
- The commit that adds `SPECS.md` must touch only `SPECS.md` (P2), and its
  pull request must hold only that commit. Tick todo.md and add the log entry
  in a separate pull request after it. (2026-11-20)
- The two `@context/...` lines in the root `AGENTS.md` must each stay alone on
  a line with no backticks, or Claude Code will not load them. (2026-11-20)
- Dates written from 2026-11-20 on are UTC (`date -u +%F`), because that is
  what an agent's clock gives. Earlier entries, and anything quoting the time
  of a message from mae, use US Eastern, so an evening message from mae can
  carry the previous day's date. (2026-11-20)
- mae likes `context/` lean: change an existing file before adding a new one,
  and add no file or routine that a short-lived session will not keep up.
  (2026-11-20)
- Shared lists and shared status blocks conflict when branches merge in
  parallel: the old "Now" block in todo.md conflicted on every Phase 5 merge.
  Anything written per session goes in its own file (a work file, a log
  entry, a decision). Never add a list of those files anywhere. (2026-12-02)
- The Tailwind browser CDN builds CSS for markup added by JS a moment
  later, so a Playwright check that reads computed styles right after
  `openModal()` or a render sees unstyled elements. Wait about 300 ms first.
  For axe-core and the Tailwind script in the cloud, fetch the npm tarballs
  from registry.npmjs.org and serve them with `page.route` (jsDelivr is
  blocked there). (2026-12-02)
- A translucent ring such as `ring-amber-500/30` fails the 3:1 focus-ring
  rule (W5) even though axe-core does not flag it; axe does not measure focus
  indicators. Use the solid focus colors from SPECS 4.1. (2026-12-02)
- On 2026-12-02 GitHub listed `claude/project-thread-1w9k14` as the repo's
  default branch, not `main`, so a fresh clone can start on that branch.
  Always branch from `origin/main`. mae can switch it back under the repo's
  Settings, Branches. (2026-12-02)
