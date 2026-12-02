# Dark theme is the default

2026-12-02, Claude Code in the cloud. PR #15, branch `claude/project-thread-9h72b5`.
Written when `main` (with the per-entry log, PR #16) was merged into the branch;
it carries that branch's "Now" handoff.

- **Input:** mae: make dark theme the default
  ([../decisions/2026-12-02-dark-default.md](../decisions/2026-12-02-dark-default.md)).
- **Changed:** SPECS.md A14, 12.10, 13.4.3 and criteria 45–46 first, then
  `index.html` and `tests/foundation.test.js`.
- **Verified:** in Chromium at 1280px, a first visit opens dark with the toggle
  reading "Switch to light mode"; switching to light survives a reload, and
  switching back to dark does too; axe-core found no violations in dark on the
  Dashboard. `python3 context/check.py` printed "0 failed" and `node --test`
  passed 97 of 97 on the branch.
- **Open:** the `main` ruleset may still require a `suite` check that nothing
  produces; if so, mae removes it from the ruleset.
