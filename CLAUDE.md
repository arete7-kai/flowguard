# FlowGuard — Monorepo Guidance

> **Product source of truth: `PROJECT_CONTEXT.md`.** Read it before planning or writing
> code. Do not change product direction unless the user explicitly asks.
> Current technical plan: `MVP_TECHNICAL_PLAN.md`.

## What FlowGuard is

FlowGuard is a **thinking-state recovery tool for AI-heavy users**. It turns AI work
sessions (ChatGPT Web, Claude Web) into short, structured, **resumable project states** so
a user can return to a project in ~30 seconds.

Core model (updated 2026-06-15, see PROJECT_CONTEXT "Direction Update"):
**Project → Session → ProgressUpdate → ResumeCard.** Project is required; Goal is optional;
**Focus is no longer a required user-facing field** (may be AI-inferred for Resume only).
The main UX is **user-controlled Start / Pause tracking** (Web App + Chrome Extension only —
no desktop app). **Resume is the core product action — always show Next Step first.**

### FlowGuard is NOT (hard constraints — PROJECT_CONTEXT §4, §43)
- Not a Todo app, Notion clone, calendar, or task manager.
- Not a full AI chat-history backup, screen recorder, or global browser monitor.
- No team collaboration, mobile app, or desktop app in MVP.
- No Cursor / Gemini / VSCode integration in MVP (MVP captures ChatGPT + Claude only).
- **Never save full AI conversations by default.** Store only structured State Snapshots.
- **Keep all raw captured text transient** (used for extraction, then discarded).

## Repository layout (npm workspaces)

```
flowguard/                 # repo root (this directory)
├─ PROJECT_CONTEXT.md      # product source of truth — do not drift from it
├─ MVP_TECHNICAL_PLAN.md   # the approved technical plan
├─ apps/
│  ├─ web/                 # Next.js 16 app — web app UI + backend API (Route Handlers)
│  └─ extension/           # Chrome MV3 extension (built in Phase 2)
└─ packages/
   └─ shared/              # @flowguard/shared — Zod schemas + types (the domain contract)
```

`@flowguard/shared` is the **single source of truth** for domain shapes (Project, Focus,
StateSnapshot, CaptureSession, ExtractedState). Both `apps/web` and `apps/extension` import
from it instead of redefining types. It is consumed as TypeScript source (no build step) —
`apps/web` transpiles it via `next.config.ts` `transpilePackages`.

## Tech stack

- Next.js 16 App Router + TypeScript (strict). Tailwind v4.
- Drizzle ORM + Turso (libSQL); local fallback `file:local.db`.
- Anthropic SDK — the single AI entry point. Extraction uses **forced tool-use** for
  structured JSON and a **static, prompt-cached** system prompt. Model is configurable via
  `ANTHROPIC_MODEL` (default: cheapest reliable model that yields structured JSON).
- Zod 4 for all validation (schemas live in `@flowguard/shared`).
- Auth: **email magic link** via Auth.js (simplest production-viable; no password storage,
  minimal OAuth). Extension authenticates to the API via **revocable pairing tokens**.
- Biome for lint + format.

## Coding rules

- `apps/web/src/app/api/` → route handlers only; no business logic.
- `apps/web/src/components/` → pure UI; never call DB or AI directly.
- `apps/web/src/lib/db/` → all DB access. `apps/web/src/lib/ai/` → all AI calls.
- All AI prompts live in `apps/web/src/lib/ai/prompts.ts`; the system prompt is static
  (not assembled at runtime). Never send full data lists to the AI — only the minimum
  needed. Note estimated token cost per prompt.
- Validate every API request body with Zod schemas from `@flowguard/shared`. No `any`.
- Errors propagate up; don't swallow them with a bottom-level `console.log`.

## Privacy rules (non-negotiable — PROJECT_CONTEXT §9, §25)

1. Capture is conversation-scoped and user-triggered. Never global monitoring.
2. Raw captured text is transient — never a DB column, never logged.
3. Confirm before save: snapshots persist only after explicit user confirmation.
4. Save structured State, not full chats.
5. Users can delete a Snapshot, Project, and their whole account.
6. Minimal Chrome permissions (`activeTab`, `storage`, `scripting`; hosts limited to
   `chatgpt.com` + `claude.ai`). No `<all_urls>`.

## Environment variables

- `ANTHROPIC_API_KEY` — server-side only; never shipped to the client/extension.
- `ANTHROPIC_MODEL` — extraction model id (configurable).
- `DATABASE_URL` — Turso/libSQL URL (or `file:local.db` locally).
- Auth.js email-provider vars (mail sender + `AUTH_SECRET`) — added in Phase 0/1.

## Working rhythm

1. Write a plan, get confirmation, then implement.
2. Implement in small steps; run `npm run check` (tsc + biome) before committing.
3. Stop and summarize after each phase.
