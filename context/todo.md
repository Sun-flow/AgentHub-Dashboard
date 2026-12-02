# To-do

Where the work stands, then the ordered plan.

## Now (updated 2026-12-02)

This block is the only place the project's status is written. Rewrite it
before you stop (routine in [setup.md](setup.md)); do not append to it. On a
branch it describes that branch, so it is already true when the branch merges.

- **State:** Phase 5, all six sections built. On `main`: the foundation
  (PR #10), Dashboard + User Management (PR #11), and Agent Contracts + Error
  Log (PR #12). This branch adds Agent Management (SPECS §8: the agents table
  with the expandable skills row of name-and-tier tiles, Configure and
  Delete) and Skills (§9: explainer, card catalog, View detail and Delete),
  with `main` merged in.
- **How the sections are added:** each section owns two marked regions in
  `index.html`, its `<section>` in the markup (`SECTION n: …` comments) and
  `/* #region SECTION <id> */` in the script. A region sets
  `sections.<id>.render(body)` and adds its click handlers with
  `Object.assign(actions, { … })`, using the action names in SPECS 13.1.7.
  Shared code goes in COMPONENTS; anything a section adds there should be
  generic. Section tests (`tests/dashboard-users.test.js`,
  `tests/agents-skills.test.js`, `tests/contracts-errors.test.js`) render
  the sections outside a browser and check the markup and actions against
  the spec.
- **Last session (2026-12-02):** built Agents and Skills and checked them in
  Chromium at 1280px and 768px, both themes: row and chevron toggles with the
  300ms transition (instant with reduced motion), menus not toggling rows,
  Configure save/cancel, deletes and their knock-on counts, focus return, and
  axe-core with the table expanded, a menu open and each modal open (no
  violations). Then merged `main` (PRs #11 and #12) into this branch. The
  other four sections were browser-checked the same way on their branches.
- **In progress:** nothing half-finished.
- **Next action:** after this merges, the tablet and accessibility passes on
  the finished page (Phase 5), then Phase 6.
- **Waiting on mae:** merging this pull request.
- **Tried and ruled out:** a card grid for agents (mae prefers a table).
  Sortable columns, Pause/Activate and "View errors" row actions. A ring on a
  failing `<tr>` (an inset left bar on the first cell is used instead).
  Skill descriptions on the agent skill tiles (name and tier only, AGT-3).
  Everything in the Stitch "Reject" list, including web fonts and Material
  Symbols. Saving the Stitch export as `.html` (it would fail T1 and T4).
- **Last verified:** `python3 context/check.py` printed "0 failed" and
  `node --test` passed 91 of 91 on this branch after merging `main`
  (2026-12-02).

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

- [x] Foundation: page shell, shared components, store (this branch, 2026-12-02)
- [x] Sections: Dashboard, Users, Agents, Skills, Contracts, Error Log (PRs #11, #12, #13, 2026-12-02)
- [ ] Tablet pass and accessibility pass on the finished page
- [ ] Keep `SPECS.md` and the build in sync (spec changes first, in their own commits)

## Phase 6 — Final review and handoff

- [ ] Run [deliverables/4-final-review.md](deliverables/4-final-review.md) at desktop and tablet widths
- [ ] Fix anything that fails; re-run only the failing checks
- [ ] Tell mae the prototype is ready for review
