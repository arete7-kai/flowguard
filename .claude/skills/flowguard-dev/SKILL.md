---
name: flowguard-dev
description: Guidance for implementing FlowGuard features (the AI work-session tracker — Web App + Chrome Extension). Use for any FlowGuard coding task: schemas, store/DB, API routes, Resume UI, the extension, or extraction. Encodes the current product direction so changes don't drift. Not for unrelated repos.
---

# FlowGuard implementation guide

Canonical specs (read when a task needs detail — don't duplicate them here):
`PROJECT_CONTEXT.md` → **"Direction Update — 2026-06-15"** (product source of truth),
`MVP_TECHNICAL_PLAN.md` → **"Direction Update"** (technical), root + `apps/web` `CLAUDE.md`.
Where older sections of those docs conflict with the Direction Updates, the updates win.

## Product direction (do not drift)

FlowGuard turns AI work sessions (ChatGPT Web, Claude Web) into short, **resumable
structured progress**. **Web App + Chrome Extension only — no desktop app.** It saves
**working state, not conversations**. It is not a Todo app, Notion clone, screen recorder,
browser monitor, or chat-history backup.

- **Start / Pause model.** The user controls tracking explicitly with Start/Pause — never
  passive/global monitoring. Web App = auth, projects, history, resume, settings. Extension
  = the daily tracker; it works **without** the web tab open once paired.
- **Start flow = pick one Project. Nothing else.** No Goal, no Focus, no manual task entry.
- **No Focus in MVP** as a user-facing field (may be AI-inferred later, for Resume only).

## Domain model: Project → Session → ProgressUpdate → ResumeCard

- **Session** — one Start→Pause/End span (`status: tracking|paused|ended`). The manual-paste
  web flow records one `ended` session per save.
- **ProgressUpdate** — the saved unit. `type: decision | next_step | blocker | progress`,
  plus `content` and optional `next_step`. Extraction is fanned into these typed rows.
- **ResumeCard** — **derived, not stored.** Aggregated per Project: latest next step
  (headline), latest progress, recent unique decisions/blockers. **Next Step always first.**
  No Why / Last Focus / Context in the simplified model.

Contracts live in `@flowguard/shared` (Zod = single source of truth). Web reads/writes go
through `apps/web/src/lib/db` (`saveProgress`, `getResumeCard`, `listProgressUpdates`).

## Privacy rules (non-negotiable)

1. Tracking is user-triggered (Start/Pause); never global monitoring.
2. **Raw captured text is transient** — used only for the extraction call; never a DB column,
   never logged. Only structured ProgressUpdates persist.
3. Save only on a clear Decision / Next Step / Blocker / meaningful Progress, or on Pause/End.
   Off-task and ambiguous content → ignore (ambiguous may become a future Pending Review).
4. Confirm before save. Users can delete a Project, its progress, and their account.
5. Extension: minimal permissions (`activeTab`, `storage`, `scripting`); hosts limited to
   `chatgpt.com` + `claude.ai`. No `<all_urls>`. `ANTHROPIC_API_KEY` is server-side only.

## Implementation order

1. `@flowguard/shared` schema/type changes first (the contract).
2. Store / DB access in `apps/web/src/lib/db`.
3. API route handlers (`apps/web/src/app/api/*` — validation only, no business logic).
4. UI (`components/` are pure UI — never call DB or AI directly).
5. Extension last (Phase 2). Deferred for now: extension Start/Pause, relevance gate /
   off-task detection, Pending Review, Focus, DB migration, auth changes.

Reuse the existing extractor prompt (`apps/web/src/lib/ai/prompts.ts`) unless the task is
explicitly a prompt upgrade. Keep changes minimal; no large refactors unless necessary.

## After-change checklist

- [ ] `npm run check` (tsc + biome) passes; run `npm run fix` for format/import issues.
- [ ] No `any`; every API body validated with a Zod schema from `@flowguard/shared`.
- [ ] No raw conversation text persisted or logged; only structured ProgressUpdates saved.
- [ ] Resume still shows Next Step first.
- [ ] Did not reintroduce Focus, Goal-required, or a single-StateSnapshot model.
- [ ] Smoke-test the touched path (e.g. create project → extract → save progress → resume).
