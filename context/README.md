# AgentHub project context

Planning material for the AgentHub admin panel prototype: an HTML, Tailwind,
and vanilla JS admin panel for a platform where companies rent AI agents. This
folder is information and plans only. Nothing here is app code.

**Status:** the checkboxes in [todo.md](todo.md) show what is done and the
next action. Work in flight is in [work/](work/), one file per branch, and
what happened is in [log/](log/), one entry per merged piece of work.

## Start here

Read in this order. This is the only reading list; other files point here.

1. [brief.md](brief.md) — the full client brief. **The brief is law.**
2. [definition-of-done.md](definition-of-done.md) — every brief expectation as a numbered, checkable item.
3. [todo.md](todo.md) — where the state is written, then the ordered plan with checkboxes.
4. [setup.md](setup.md) — session routine, rules that are easy to break, which source wins, where things go, tools, gotchas.
5. [open-questions.md](open-questions.md) and [decisions/](decisions/) — what is waiting on mae, and what mae has settled.
6. The checklist in [deliverables/](deliverables/) for the deliverable in hand, and [domain.md](domain.md) when writing data or the spec.

Then run `python3 context/check.py` from the repo root and read what it prints.

## Index

| File | What it is |
| --- | --- |
| [brief.md](brief.md) | Complete transcription of the brief (sections B0–B5) |
| [definition-of-done.md](definition-of-done.md) | DoD items P, S, T, L, D1–D6, X, W (accessibility) with source and check |
| [todo.md](todo.md) | Where the state is written, then Phases 0–6 with checkboxes |
| [setup.md](setup.md) | Session routine, repo, rules, which source wins, where things go, tools, dark mode, testing, building `index.html`, gotchas |
| [domain.md](domain.md) | Entities, relationships, and consistency rules for the hardcoded data |
| [references.md](references.md) | html-hello template, Google Stitch, Tailwind |
| [open-questions.md](open-questions.md) | Questions waiting on mae, each with a proposed default, and the answered ones |
| [deliverables/README.md](deliverables/README.md) | The three deliverables and their order |
| [deliverables/1-specs.md](deliverables/1-specs.md) | SPECS.md outline and completion checklist |
| [deliverables/2-stitch-proposal.md](deliverables/2-stitch-proposal.md) | Stitch proposal steps and checklist |
| [deliverables/3-prototype.md](deliverables/3-prototype.md) | Build order and full completion checklist |
| [deliverables/4-final-review.md](deliverables/4-final-review.md) | Git, static, and manual test script mirroring the evaluation |
| [design/stitch-proposal.md](design/stitch-proposal.md) | Review of the Google Stitch proposal: divergences from the DoD, what to adopt, what to reject; the raw export is `design/stitch-proposal.html.txt` |
| [decisions/](decisions/) | One note per decision or batch of answers from mae |
| [work/](work/) | One work file per branch in flight; rules and format in [work/README.md](work/README.md) |
| [log/](log/) | One entry per merged piece of work or new material; rules and format in [log/README.md](log/README.md). Replaced the ingestion log table on 2026-12-02 |
| `check.py` | Checks the commit-order rule, links, DoD IDs, question numbers, work file and log names, and lists unmerged branches with their goals. Run at session start and before every push |
| [_templates/context-note.md](_templates/context-note.md) | Template for a new note |
