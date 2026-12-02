# To-do

Where the work stands, then the ordered plan.

## Where things stand

Nothing in this block is rewritten per session, so parallel branches do not
conflict on it. Read the state from these places instead:

- **Done and next:** the checkboxes below. The first unticked box is the next
  action. Tick a box in the commit that finishes it.
- **Work in flight:** [work/](work/), one file per branch. `python3 context/check.py`
  lists every unmerged branch with the goal from its work file.
- **What happened and how it was verified:** [log/](log/), one entry per
  merged piece of work, newest last by name.
- **Waiting on mae:** [open-questions.md](open-questions.md), and the open
  pull requests on GitHub.
- **How the build is put together, and what was ruled out:** "Building
  `index.html`" in [setup.md](setup.md).

## Plan

Check items off as they are done and note the commit, pull request, or
decision that closed them. Work top to bottom: each phase depends on the one
before it.

## Phase 0 — Organize (done)

- [x] Set up `context/` and ingest the brief (2026-11-19)
- [x] Transcribe the brief into [brief.md](brief.md) as the source of truth
- [x] Write [definition-of-done.md](definition-of-done.md), deliverable checklists, setup guide, domain model

## Phase 1 — Settle open questions

- [x] mae answered Q3–Q13 (2026-11-19), recorded in `decisions/` and folded into the DoD
- [x] Tailwind v4 CDN (Q11) and single `index.html` (Q8) chosen
- [x] Q1 (agent owner) and Q2 (users vs clients, plan = tier) answered, or defaults accepted (defaults, 2026-11-20)
- [x] Q14 and Q15 (the two interpretations recorded with mae's answers) confirmed, or defaults accepted (defaults, 2026-11-20)

## Phase 2 — Plan the hardcoded dataset

- [x] Draft the canonical dataset (written straight into `SPECS.md` section 14, PR #4) following the rules in [domain.md](domain.md):
      ≥5 users, ≥4 agents (covering active, inactive, failing), ≥4 skills,
      ≥4 contracts (active and past), ≥6 errors (several types/severities)
- [x] Give each skill a list price and minimum tier; give each contract line a list and sold price
- [x] Derive dashboard values from it (active agents, failing agents, monthly revenue, discount losses = full price − sold)
- [x] Cross-check consistency (agent names, skill counts, contract totals)

## Phase 3 — Write and commit SPECS.md

- [x] Write `SPECS.md` at the repo root following [deliverables/1-specs.md](deliverables/1-specs.md)
- [x] Cold-read test with a fresh agent
- [x] Commit `SPECS.md` **alone**, before any HTML file exists, in a pull request that holds only that commit (PR #4, commit `4811646`, merged 2026-11-20)
- [x] After that pull request is merged, add the accessibility rules (W1–W9) to `SPECS.md` in a new commit of its own (PR #7, 2026-11-20)
- [x] ~~Delete `context/dataset.md`~~: not needed, the file was never created

## Phase 4 — Stitch visual proposal

- [x] Generate the proposal from `SPECS.md` ([deliverables/2-stitch-proposal.md](deliverables/2-stitch-proposal.md)) (mae, HTML export saved 2026-12-02)
- [x] Record divergences and adopted visual direction ([design/stitch-proposal.md](design/stitch-proposal.md), 2026-12-02)
- [x] Settle Q16 (palette), then apply the "Adopt" list to `SPECS.md` in a new commit (warm palette, 2026-12-02)

## Phase 5 — Build the prototype

- [x] Foundation: page shell, shared components, store (PR #10, 2026-12-02)
- [x] Sections: Dashboard, Users, Agents, Skills, Contracts, Error Log (PRs #11, #12, #13, 2026-12-02)
- [x] Tablet pass and accessibility pass on the finished page (branch `claude/project-thread-gv4wfe`, 2026-12-02)
- [ ] Keep `SPECS.md` and the build in sync (spec changes first, in their own commits)

## Phase 6 — Final review and handoff

- [x] Run [deliverables/4-final-review.md](deliverables/4-final-review.md) at desktop and tablet widths (branch `claude/project-thread-kxbuci`, 2026-12-02)
- [x] Fix anything that fails; re-run only the failing checks (nothing failed, 2026-12-02)
- [x] Tell mae the prototype is ready for review (2026-12-02)
