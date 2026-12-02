---
title: Dark theme is the default
topic: decision
sources:
  - mae, project chat 2026-12-02 ("make dark theme the default")
updated: 2026-12-02
status: stable
---

# Dark theme is the default

## Summary

mae asked for the panel to open in dark mode. It now opens dark on a first
visit and whenever `localStorage` is unavailable, and opens light only when
the user switched to light earlier (`agenthub-theme` = `light`). The top-bar
toggle works as before.

## Details

What changed in `SPECS.md` (one commit, before the code):
- A14: "Default is light" became "Default is dark".
- 12.10: the toggle markup is written in its dark state (`sun` icon,
  `aria-pressed="true"`, `aria-label="Switch to light mode"`).
- 13.4.3: the markup is `<html lang="en" class="dark">`; the head script
  removes `dark` before first paint only when `light` is saved. The OS color
  preference is still ignored.
- Acceptance criteria 45 and 46 cover the dark default.

Putting `dark` on `<html>` in the markup, rather than adding it from the
script, means the page is dark even before or without the head script, so
there is no light flash. The palette and contrast rules (4.1, 13.7.6) are
unchanged: both themes were already specified and checked.

## Related

- [2026-12-02-warm-palette.md](2026-12-02-warm-palette.md)
- [2026-11-20-accessibility-from-past-builds.md](2026-11-20-accessibility-from-past-builds.md)
