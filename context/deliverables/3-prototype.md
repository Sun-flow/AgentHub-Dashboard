# Deliverable 3: HTML prototype

Build strictly against `SPECS.md`. If the spec turns out wrong or incomplete,
fix the spec first (new commit), then build.

## Build order (suggested)

1. Page shell in a single `index.html`: `<header>` top bar, `<nav>` sidebar,
   `<main>`, Tailwind v4 CDN, dark-mode variant. (T1–T7, L1–L3)
2. Shared components in vanilla JS: dropdown, modal, confirm-delete modal,
   collapsible, theme toggle, tier lock. (X1–X5, X8)
3. Hardcoded data from the spec, defined once as an in-memory store; every
   section renders from it so deletes propagate. (X7, X8)
4. Sections in order: Dashboard, Users, Agents, Skills, Contracts, Error Log.
5. Tablet pass and visual polish. (T8, T9)
6. Accessibility pass: keyboard walk, then the axe-core scan, in both themes. (W1–W9)

## Completion checklist

**Constraints**
- [x] T1 single `index.html`
- [x] T2 Tailwind v4 browser CDN only
- [x] T3 no CSS files; one `text/tailwindcss` block with only the dark variant
- [x] T4 `grep -rn 'style=' --include='*.html' .` returns nothing
- [x] T5 vanilla JS only, no frameworks, jQuery, or build tools
- [x] T6 no network calls for data
- [x] T7 semantic tags used correctly
- [x] T8 usable at desktop (~1280px) and tablet (~768px) widths

**Shell**
- [x] L1 sidebar links to all six sections
- [x] L2 active-section indicator
- [x] L3 dark/light toggle in the top bar

**Dashboard**
- [x] D1.1 four metric cards with the four required metrics
- [x] D1.2 each card has icon, label, value
- [x] D1.3 full-width weekly chart placeholder below cards
- [x] D1.4 counts match agent data
- [x] D1.5 discount losses = full-price total − sold total

**User Management**
- [x] D2.1 table, ≥5 users, name/email/plan/status badge
- [x] D2.2 `⋮` dropdown: View detail, Delete
- [x] D2.3 View detail → full user record modal
- [x] D2.4 modal closes via button and backdrop
- [x] D2.5 tier-locked skills greyed with lock icon + tier name

**Agent Management**
- [x] D3.1 ≥4 agents with name, owner, status badge, skill list
- [x] D3.2 skill lists collapsed on load
- [x] D3.3 expand/collapse with visible smooth transition
- [x] D3.4 `⋮` dropdown: Configure, Delete
- [x] D3.5 Configure → modal with editable `<textarea>` system prompt
- [x] D3.6 modal closes via button and backdrop
- [x] D3.7 active, inactive, and failing all appear

**Skills**
- [x] D4.1 ≥4 skills with name, description, agents-enabled count
- [x] D4.2 in-panel "what is a skill" explanation
- [x] D4.3 `⋮` dropdown: View detail, Delete
- [x] D4.4 View detail → modal
- [x] D4.5 modal closes via button and backdrop
- [x] D4.6 counts match agent skill lists
- [x] D4.7 minimum tier shown; modal has no price or contracts

**Agent Contracts**
- [x] D5.1 table, ≥4 contracts, all required columns
- [x] D5.2 active and past contracts both present
- [x] D5.3 `⋮` dropdown with View detail only
- [x] D5.4 View detail → breakdown modal with itemized skill prices
- [x] D5.5 modal closes via button and backdrop
- [x] D5.6 names, skills, and totals consistent
- [x] D5.7 list price and sold price per skill shown

**Error Log**
- [x] D6.1 ≥6 entries with timestamp, agent, type badge, description
- [x] D6.2 color-coded badges by type or severity
- [x] D6.3 `⋮` dropdown: View detail, Mark as resolved
- [x] D6.4 View detail → full error trace modal
- [x] D6.5 modal closes via button and backdrop
- [x] D6.6 agent names match
- [x] D6.7 resolved entries darkened in place
- [x] D6.8 severity colors as agreed (Warning is yellow, Q16)

**Global**
- [x] X1 dark mode covers everything (sections, tables, badges, dropdowns, modals)
- [x] X2 mode persists across all six sections
- [x] X3 every row's dropdown opens and closes on click
- [x] X4 every dropdown closes on outside click
- [x] X5 every modal closes via button and backdrop
- [x] X6 View detail modal works in Users, Skills, Contracts, Error Log
- [x] X7 data consistent everywhere
- [x] X8 Delete confirms in-page, removes from data + UI, dependent numbers update
- [x] X9 USD and agreed date formats

**Accessibility** ([decision](../decisions/2026-11-20-accessibility-from-past-builds.md))
- [x] W1 everything reachable and usable by keyboard, in visual order, no positive `tabindex`
- [x] W2 visible focus indicator everywhere, both themes; no bare `outline-none`
- [x] W3 `aria-label` on text-less controls, textarea labelled, state ARIA matches the screen
- [x] W4 decorative icons `aria-hidden`; badges carry text, not color alone
- [x] W5 AA contrast in light and dark (4.5:1 text, 3:1 focus rings and badge outlines)
- [x] W6 `motion-reduce:transition-none` on everything that animates
- [x] W7 skip link first; one `<h1>`; labelled nav and sections
- [x] W8 Escape closes menus and modals; focus moves into modals and back out
- [x] W9 axe-core clean on every section, with a menu and a modal open, both themes
