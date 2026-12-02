---
title: Google Stitch proposal, review
topic: deliverable
sources:
  - mae, chat 2026-12-02 (Stitch HTML export, saved as stitch-proposal.html.txt)
updated: 2026-12-02
status: stable
---

# Google Stitch proposal, review

## Summary

mae generated a visual proposal in Google Stitch from `SPECS.md` (Phase 4,
DoD P4) and exported it as one HTML page. It is saved unchanged, apart from
mae's one-line lead-in, in [stitch-proposal.html.txt](stitch-proposal.html.txt).
The `.txt` extension is deliberate: as a `.html` file it would trip the T1
file listing and the T4 `style=` grep in the final review. Stitch is design
guidance only. It has no say on structure, data, components or behavior
([../setup.md](../setup.md), "Which source wins"), and most of it diverges
from the DoD. A few ideas are worth keeping, listed below, and mae chose Stitch's warm
palette (Q16, [../decisions/2026-12-02-warm-palette.md](../decisions/2026-12-02-warm-palette.md)).
Both are now in `SPECS.md`.

To view it, copy the file to a scratch folder outside the repo as `.html` and
open it in a browser. It loads Tailwind and fonts from the network.

## What Stitch produced

One scrolling page, warm cream surfaces with an amber-brown primary
(Material 3 color tokens), Inter and JetBrains Mono from Google Fonts,
Material Symbols icons, Tailwind v3 Play CDN with a custom config. All six
sections are present in sidebar order. The agents listing is a table with
expandable skills rows (it followed the PR #8 spec), so the card problem
from the first attempt is gone.

## Divergences from the definition of done

Grouped by kind. Each one is resolved by following `SPECS.md`, which already
meets the DoD; none of them needs a spec change.

**Technical constraints**
- T2 / C3: Tailwind v3 Play CDN (`cdn.tailwindcss.com`) with a `tailwind.config`, not the pinned v4 browser CDN.
- T3 / C5: a custom `<style>` block (base layer, hidden scrollbars).
- T4: 8 inline `style=` attributes (bar heights, a progress width); JS also sets `element.style.opacity`.
- C5 / C11 / C12: Google Fonts (Inter, JetBrains Mono) and Material Symbols icon font. Ligature icons are read aloud as words like "grid_view" (W4).

**Shell and global behavior**
- L1 / L2: sidebar links are `href="#"`, the page does not switch sections and the active state never moves.
- L3 / X1 / X2: the light/dark button does nothing and the page has no `dark:` classes at all.
- X3 / X4: `⋮` buttons are drawn but open no menu.
- X5 / X6 / X8: no modals anywhere, so no View detail, no Configure, no delete confirmation.
- X7: the data is Stitch's own, not `SPECS.md` §14 (see Data below).

**Sections**
- D1.1: card 4 is "Fleet Exceptions", not failing agents; values are invented ($49,740.00 revenue, -$5,160.00 losses) and do not follow D1.5.
- D1.3: a drawn bar chart instead of a placeholder. Acceptable in spirit, but built with inline heights.
- D2.2: some user rows replace `⋮` with "resend invite" or "restore" icons.
- D3.1: no owner column. D3.4 / D3.5: inline "Configure", "View Incident", "Assign Skills" buttons; no textarea.
- D4.3 / D4.4: skill cards have no `⋮` and no detail modal. D4.7: tiers differ from the spec (Knowledge Base Q&A shown as Starter+).
- D5.1 / D5.3 / D5.4: no `⋮`, no breakdown modal, no list vs sold prices (D5.7).
- D6.1: only 3 error entries (6 required, the spec has 8). D6.2 / D6.8: no Info severity and no orange Error badge; Warning is peach. D6.3: inline "Retry Job" / "Ack" buttons instead of `⋮` with View detail and Mark as resolved. D6.7: resolving uses `opacity`, which W5 rules out.

**Data** (all of it differs from §14)
- Agents carry suffixes (Atlas A-01), Drift is "Dart", statuses are swapped (Beacon active, Cipher failing), owners are missing, skill lists differ.
- User emails use other domains; 5 contracts instead of 7, with different amounts and terms.

**Accessibility (W1–W9)**
- No skip link, 3 ARIA attributes in the whole page, almost no focus styles, no `motion-reduce`, hidden scrollbars.

**Extra features not in the brief** (do not build, P5 and SPECS §17)
- Search, Invite, Provision Agent, status filter tabs, Create Custom Skill, Draft Agreement, Acknowledge All, Retry Job, Force Fleet Re-Index.
- Notifications bell, telemetry strip (region, sync cycle, uptime), Subsystem Health panel, version and uptime in the sidebar footer.
- Trend figures ("+18.4% vs Oct"), agent UUIDs, last-heartbeat column, skill categories as tags.

## Visual direction

### Adopt (no conflict with the brief or the DoD)

Checked against `SPECS.md` on 2026-12-02. Items 1, 3 and 5 turned out to be
in the spec already; 2 and 4 were added to `SPECS.md`.

1. **Metric card footer line.** A small muted line under each value, derived from §14. Already in DASH-1 (sub-lines).
2. **Uppercase metric labels** (`text-xs font-semibold uppercase tracking-wide`) and `tabular-nums` on the metric values. Added to DASH-2; money columns already used `tabular-nums`.
3. **Monospace for machine values**: Tailwind's own `font-mono` stack (no web font, C12 holds). Already used for contract IDs, error timestamps, the trace and the textarea.
4. **Skills row as tiles**: in the expanded agent row, each skill is a tile in a grid with a left amber accent bar, the skill name and its minimum-tier badge on one line. Stitch's description line is left out (mae, 2026-12-02): this is an admin panel, so there is nothing to advertise. Added to AGT-3.
5. **Skill explainer as a callout**: already SKL-1 (tinted box with the `light-bulb` icon).

Already in the spec and matching Stitch, so nothing to change: the tinted
pill for the active sidebar link (SHELL-3), status badges with a leading dot
(§4.3), and the full-width expandable skills row.

### Palette (Q16, decided 2026-12-02: warm)

Stitch's warm palette (cream `#fff8f4` surfaces, amber-brown `#815500`
primary) versus the spec's slate neutrals and indigo primary (§4.1). In
Tailwind's built-in colors the warm version is roughly `stone` neutrals with
an `amber-700` / `amber-800` primary. The catch: the agreed severity colors
(Q7, D6.8) put Warning on amber and Error on orange, so an amber primary
would make buttons, active links and Warning badges look alike. mae chose
the warm palette; Warning moved to yellow to keep them apart. Details in
[../decisions/2026-12-02-warm-palette.md](../decisions/2026-12-02-warm-palette.md).

### Reject

Everything in the divergence list above, the Material Symbols and web
fonts (C5, C11, C12), and the hidden scrollbars.

## Related

- [../deliverables/2-stitch-proposal.md](../deliverables/2-stitch-proposal.md), the checklist this closes.
- [../decisions/2026-11-20-agents-as-table.md](../decisions/2026-11-20-agents-as-table.md), the first Stitch attempt.
- `SPECS.md` §4 (visual system), §5 (shell), DASH-1, AGT-3, SKL-1.
