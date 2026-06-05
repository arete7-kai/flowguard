# FlowGuard

**Never lose your train of thought again.**

FlowGuard is a thinking-state recovery tool for AI-heavy users. It converts AI work sessions
(ChatGPT Web, Claude Web) into short, structured, **resumable project states** — so you can
reopen a project and know *what to do next* within ~30 seconds, without re-reading long AI
conversations.

> 产品定位：FlowGuard 是一个面向 AI 重度用户的思维状态恢复工具，帮助用户在 AI 等待、走神、
> 长项目切换后快速回到原来的工作状态。

It answers five questions on resume: **What was I working on? Why? What did I decide? What's
blocked? What should I do next?**

Product source of truth: [`PROJECT_CONTEXT.md`](./PROJECT_CONTEXT.md).
Technical plan: [`MVP_TECHNICAL_PLAN.md`](./MVP_TECHNICAL_PLAN.md).

---

## Core model

```
Project → Focus → State Snapshot → Resume
```

- **Project** (required): a long-running workstream.
- **Focus**: the current thinking thread inside a project (AI-suggested, user-confirmed).
- **State Snapshot**: the structured state needed to resume — Next Step first.
- **Resume**: the core action. A short recovery card, not a report.

Goal is optional in MVP.

## What this is — and isn't

FlowGuard restores *thinking state*. It is **not** a Todo app, Notion clone, calendar,
chat-history backup, screen recorder, or browser monitor. It captures **only** the AI
conversations you choose, stores **structured state (not full chats)**, and treats raw
captured text as transient. See `PROJECT_CONTEXT.md` §4, §9, §43 for the full constraints.

## Repository structure (npm workspaces monorepo)

```
flowguard/
├─ apps/
│  ├─ web/         Next.js 16 app — web UI + backend API (Route Handlers)
│  └─ extension/   Chrome MV3 extension (Phase 2)
└─ packages/
   └─ shared/      @flowguard/shared — Zod schemas + types (the domain contract)
```

`@flowguard/shared` holds the domain contracts (Project, Focus, StateSnapshot,
CaptureSession, ExtractedState) used by both the web app and the extension.

## Tech stack

| Area | Choice |
|------|--------|
| Web + API | Next.js 16 (App Router), TypeScript strict |
| Styling | Tailwind v4 |
| DB | Turso (libSQL/SQLite) + Drizzle ORM |
| Validation | Zod 4 (`@flowguard/shared`) |
| AI | Anthropic SDK — forced tool-use for structured JSON, model via `ANTHROPIC_MODEL` |
| Auth (web) | Email magic link (Auth.js) |
| Auth (extension) | Revocable pairing tokens |
| Extension | Chrome Manifest V3 |
| Lint/format | Biome |

## Getting started

Requires Node 20+ and npm 9+ (workspaces).

```bash
# from the repo root
npm install            # installs all workspaces and links @flowguard/shared

npm run dev            # starts the web app (apps/web) at http://localhost:3000
npm run check          # tsc --noEmit + biome check (run before committing)
npm run build          # production build of the web app
```

### Environment variables (`apps/web/.env.local`)

```
ANTHROPIC_API_KEY=...        # server-side only — never shipped to the client/extension
ANTHROPIC_MODEL=...          # extraction model id (cheapest reliable structured-JSON model)
DATABASE_URL=...             # Turso/libSQL URL, or file:local.db for local dev
AUTH_SECRET=...              # Auth.js (added during auth setup)
# + email-provider vars for magic-link sign-in
```

## Privacy principles (non-negotiable)

1. Capture is conversation-scoped and user-triggered — never global monitoring.
2. Raw captured text is transient: never persisted by default, never logged.
3. Confirm before save — snapshots persist only after explicit user confirmation.
4. Store structured State, not full AI conversations.
5. Users can delete any Snapshot, Project, or their entire account.
6. The extension requests minimal Chrome permissions and only accesses `chatgpt.com` and
   `claude.ai`.

## Status

**Phase 0 complete** — monorepo restructured to FlowGuard, shared domain contracts in
place, Todo-app framing removed. No feature code yet. See `MVP_TECHNICAL_PLAN.md` §11 for
the phase plan; Phase 1 (core Project → State → Resume loop via manual paste) is next.
