# @flowguard/web

The FlowGuard web app + backend API (Next.js 16, App Router).

This package is part of the FlowGuard monorepo — see the root [`README.md`](../../README.md)
for product context, the full tech stack, and setup. Product source of truth:
[`PROJECT_CONTEXT.md`](../../PROJECT_CONTEXT.md).

## Run

From the **repo root** (preferred, sets up workspaces):

```bash
npm install
npm run dev        # http://localhost:3000
```

Or from this directory once dependencies are installed:

```bash
npm run dev
npm run check      # tsc --noEmit + biome check (run before committing)
npm run build
```

## Environment (`.env.local`)

```
ANTHROPIC_API_KEY=...   # server-side only
ANTHROPIC_MODEL=...     # extraction model id
DATABASE_URL=...        # Turso/libSQL URL or file:local.db
AUTH_SECRET=...         # Auth.js
```

## Responsibilities
- Web UI: Projects, Project detail, **Resume** (core action), Settings, Privacy.
- API (`src/app/api`): captures, extraction, snapshots, projects, auto-capture sessions,
  extension pairing.

Domain contracts (Project, Focus, StateSnapshot, CaptureSession, ExtractedState) come from
`@flowguard/shared`. Do not redefine them here.
