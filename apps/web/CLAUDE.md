# FlowGuard Web App (`apps/web`)

> Product source of truth: root `../../PROJECT_CONTEXT.md`. Monorepo guidance: root
> `../../CLAUDE.md`. This file covers the web app + backend only.

The Next.js app serves both the **FlowGuard web app UI** (Projects, Resume, Settings,
Privacy) and the **backend API** (Route Handlers under `src/app/api`). The Resume page is
the core product surface — **Next Step always first**.

This is **not** a Todo app. Do not build todo/task lists, calendars, or chat-history backup.

## Tech stack
- Next.js 16 App Router + TypeScript (strict) + Tailwind v4
- Drizzle ORM + Turso (libSQL); local fallback `file:local.db`
- Anthropic SDK (the single AI entry point)
- Zod 4 — schemas imported from `@flowguard/shared` (do not redefine domain types here)
- Biome (lint + format)

## Directory rules (strict)
- `src/app/api/`     → route handlers only; no business logic
- `src/components/`  → pure UI; never call DB or AI directly
- `src/lib/db/`      → all database access (Drizzle client, schema, queries)
- `src/lib/ai/`      → all AI calls; prompts live in `src/lib/ai/prompts.ts`
- Domain types/schemas come from `@flowguard/shared`, not a local `types.ts`

## Coding rules
- No `any`. Every API request body validated with a Zod schema from `@flowguard/shared`.
- Component props use explicit interfaces. Components never touch DB or AI.
- The AI system prompt is static in `prompts.ts` (not assembled at runtime). Send only the
  minimum data to the model. Note estimated token cost per prompt.
- Errors propagate up; don't swallow them at a low level.

## AI extraction
- Structured output via Anthropic **forced tool-use**, matching `extractedStateSchema`.
- Static **prompt-cached** system prompt. Model id from `ANTHROPIC_MODEL` (configurable;
  default = cheapest reliable model producing structured JSON).

## Privacy (non-negotiable — PROJECT_CONTEXT §9, §25)
- Raw captured text is transient: used for extraction, never stored as a column, never
  logged. Only structured State Snapshots persist, and only after user confirmation.
- All queries scoped by `user_id`. Users can delete Snapshot / Project / account.
- Extension calls authenticate via revocable pairing tokens (hash stored, never raw token).

## Environment variables
- `ANTHROPIC_API_KEY` (server-side only), `ANTHROPIC_MODEL`
- `DATABASE_URL` (Turso/libSQL or `file:local.db`)
- `AUTH_SECRET` + email-provider vars (magic-link auth)

## Commands
- `npm run dev` · `npm run check` (tsc + biome) · `npm run build`
- Run `npm run check` before committing.
