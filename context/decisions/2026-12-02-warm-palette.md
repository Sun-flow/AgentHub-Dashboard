---
title: Warm stone and amber palette
topic: decision
sources:
  - mae, decision card 2026-12-02 ("Switch to warm stone and amber")
updated: 2026-12-02
status: stable
---

# Warm stone and amber palette

## Summary

After the Google Stitch proposal ([../design/stitch-proposal.md](../design/stitch-proposal.md)),
mae chose to switch the panel from slate neutrals and an indigo primary to
Stitch's warm direction, built from Tailwind's own colors: `stone` neutrals
and an `amber` primary. This answers Q16. To keep the agreed severity colors
apart from the new primary, Warning moves from amber to yellow (amends Q7,
DoD D6.8).

## Details

mae was asked: "Keep the slate and indigo colors, or switch to Stitch's warm
palette?" and picked "Switch to warm stone and amber", whose stated
consequence was: recolor SPECS.md to stone neutrals with an amber primary,
recheck contrast, and change the severity colors so they don't clash.

What changed in `SPECS.md` (one commit):
- Every `slate-*` class is now the same shade of `stone-*`.
- Primary: `text-amber-700` / `dark:text-amber-300`; buttons `bg-amber-700 hover:bg-amber-800 text-white`, in dark `bg-amber-400 text-stone-950 hover:bg-amber-300`; focus rings `outline-amber-700` / `dark:outline-amber-400`. Active sidebar link, brand tile, avatar, agent and skill icon tiles and the "What is a skill?" callout follow.
- Severity **Warning** is yellow (`bg-yellow-100 text-yellow-800`, `dark:bg-yellow-500/15 dark:text-yellow-300`). Critical red, Error orange, Info blue are unchanged.
- Things that used amber for another meaning moved to rose: the discount-losses metric card accent and the discount amounts in the contract breakdown. The active-agents card takes amber.
- Plan/tier **Pro** stays indigo, which is now distinct from the primary.
- Contrast was checked by hand calculation (Tailwind hex values): `stone-500` on white 4.8:1 and on `stone-50` 4.6:1; `amber-700` on white 5.0:1; white on `amber-700` 5.0:1; `stone-950` on `amber-400` 11.8:1; `yellow-800` on `yellow-100` 6.4:1. Rules added to SPECS 13.7.6.

Not adopted from Stitch: its exact Material color tokens, Inter and
JetBrains Mono (web fonts stay banned, C5, C12), Material Symbols (C11).

## Related

- [2026-11-19-open-question-answers.md](2026-11-19-open-question-answers.md), Q7, amended here for Warning only.
- [../design/stitch-proposal.md](../design/stitch-proposal.md)
