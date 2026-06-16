# FlowGuard — MVP Technical Implementation Plan

> Source of truth: `PROJECT_CONTEXT.md`. This plan does **not** change product direction.
> Status: plan only — no code written yet. Awaiting confirmation before implementation.

---

## Direction Update — 2026-06-15 (AUTHORITATIVE; supersedes conflicting detail below)

Reflects `PROJECT_CONTEXT.md` → "Direction Update — 2026-06-15". Where the sections
below assume the old `Project → Focus → StateSnapshot` capture-button model, this
update governs. The tech stack (§1), architecture shell (§2), folder layout (§3),
security/privacy (§9), and store checklist (§10) are unchanged.

### U1. UX model: Start / Pause tracking (replaces per-capture buttons)

The extension's primary interaction is a **tracking session** the user toggles with
**Start / Pause**, not a "Capture recent 8 messages / Auto Capture" button set.
- **Start** → pick one Project → status becomes `tracking`.
- While `tracking`, the content script observes only the supported AI page.
- **Pause** / **End** → stop observing; run a final extraction.

The old §16 Extension UI States and §15/§17 capture-scope specs are reframed
around this Start/Pause lifecycle. The **manual-paste web flow stays** as a
fallback and as the Phase-1 validation surface.

### U2. Web App works without the extension; extension works without the web tab

Web App = auth, projects, history, resume, settings. Extension = the daily
tracker. After login/pairing the extension runs independently (no open web tab
required). Auth via the pairing-token model in §9 is unchanged.

### U3. Domain model: Project → Session → ProgressUpdate → ResumeCard

This **replaces** the single-`StateSnapshot`-per-project model in §4 and §12.

```
projects            (mostly unchanged; drop the hard dependency on latest_snapshot_id)
  id, user_id, goal_id NULL, name, description,
  status 'active'|'archived', created_at, updated_at

sessions            NEW — the tracking lifecycle
  id PK, user_id FK, project_id FK,
  status TEXT  -- 'tracking' | 'paused' | 'ended'
  started_at, paused_at NULL, ended_at NULL,
  source_apps TEXT,   -- JSON string[] e.g. ["chatgpt","claude"]
  created_at, updated_at
  INDEX (project_id, started_at DESC)

progress_updates    NEW — replaces state_snapshots as the unit of saved work
  id PK, user_id FK, project_id FK, session_id FK,
  type TEXT,          -- 'decision' | 'next_step' | 'blocker' | 'progress'
  content TEXT,
  next_step TEXT NULL,
  source_app TEXT,    -- 'chatgpt' | 'claude' | 'manual'
  created_at
  INDEX (project_id, created_at DESC)
  INDEX (session_id)
```

**ResumeCard is derived, not stored** — computed per Project by aggregating its
`progress_updates`: newest meaningful progress + important decisions + open
blockers + the latest `next_step`, with `updated_at` = max(createdAt). The Resume
page (§7, §28–§36 layout rules) renders this aggregate; Next Step still first.

> Migration note: the current Phase-1 `StateSnapshot` maps cleanly onto a single
> `ended` Session whose snapshot fields become typed `ProgressUpdate`s (one
> `next_step`, N `decision`s, N `blocker`s, one `progress`). No data is in
> production, so this is a contract rename, not a data migration.

### U4. Extraction is now event-triggered and classifies type

Extraction runs when the AI detects a clear **Decision / Next Step / Blocker /
meaningful Progress**, and on **Pause / End**. The extractor must:
- emit **zero or more** typed `ProgressUpdate`s (not always a full snapshot),
- return **nothing to save** for off-task or ambiguous content,
- keep raw text transient (used for the call, never persisted/logged).

This changes the `emit_state` tool (§8) from "always emit one snapshot" to
"emit a list of typed updates, possibly empty," plus a relevance gate. The static,
prompt-cached system-prompt approach is unchanged.

### U5. Phasing change

- **Phase 1 (now):** evolve the manual-paste web loop onto the new
  `Session → ProgressUpdate → ResumeCard` model. No extension yet. (Smallest next
  step — see the separate proposal.)
- **Phase 2:** extension Start/Pause tracking + pairing + DOM observers feeding
  the same `/api/progress` contract.
- **Phase 3+:** event-trigger detection tuning, Pending Review for ambiguous
  content, multi-app sessions.

---

## 0. Starting Point & Key Findings

There is already a scaffold at `focus-todo/`:

- **Next.js 16 App Router + TypeScript (strict)**, Tailwind v4, Drizzle ORM + Turso (libSQL), Anthropic SDK `0.100.1`, Zod 4, Biome.
- All source files are **empty stubs** — nothing is implemented yet. No migrations exist.
- `ANTHROPIC_API_KEY` and `DATABASE_URL` are already set in `.env.local`.
- Its `CLAUDE.md` describes a "Focus Todo" app — this conflicts with FlowGuard constraint #1 ("Do not turn FlowGuard into a Todo app").

**Decision:** Reuse this stack (it fits FlowGuard well) but repurpose the project to FlowGuard. The existing `todos` placeholder route/hook and the todo-app framing in `CLAUDE.md` will be removed/rewritten. This avoids a from-scratch rebuild while honoring the product direction.

This plan addresses all 12 deliverables requested in `PROJECT_CONTEXT.md` §44.

---

## 1. Recommended Tech Stack

Keep the existing stack; add only what the product requires.

| Layer | Choice | Why |
|---|---|---|
| Web framework | **Next.js 16 (App Router) + TypeScript strict** | Already scaffolded; one codebase serves both the web app UI and the backend API (Route Handlers). |
| Styling | **Tailwind v4** | Already present. Card-first Resume UI is fast to build. |
| DB | **Turso (libSQL/SQLite)** via **Drizzle ORM** | Already configured; falls back to `file:local.db` locally. Cheap, simple, good enough for MVP scale. |
| Validation | **Zod 4** | Shared request/response contracts between extension ↔ backend ↔ web. |
| AI | **Anthropic SDK** (`@anthropic-ai/sdk`) | The single AI entry point (per existing `CLAUDE.md` rule). Model: **`claude-haiku-4-5`** for extraction (fast/cheap), with the option to escalate to `claude-sonnet-4-6` if quality testing demands it. Use **forced tool-use** for structured JSON + **prompt caching** on the system prompt. |
| Auth (web) | **Auth.js v5 (NextAuth) + Drizzle adapter**, Google OAuth + email magic link | Low friction for the student/dev/job-seeker audience; integrates with Turso. |
| Auth (extension → API) | **Extension pairing token** (see §9) | MV3-friendly; avoids fragile cross-origin cookie flows; store-review clean. |
| Extension | **Manifest V3 Chrome Extension**, plain TS + Vite build | MV3 is required (§10, §23). Vite gives fast bundling of content scripts + popup. |
| Lint/format | **Biome** | Already present. |
| Hosting | **Vercel** (web + API) + **Turso** (DB) | Zero-config Next.js deploy; serverless route handlers are fine for this workload. |
| Repo layout | **npm workspaces monorepo** | Lets the extension and backend share Zod schemas/types for the Snapshot contract (single source of truth). |

**Deliberately NOT in MVP** (per §7, §43): Cursor/Gemini/VSCode integration, mobile/desktop apps, team collaboration, calendar, full-text chat backup, global monitoring, complex task management.

---

## 2. System Architecture

```
┌─────────────────────────┐         ┌──────────────────────────────────────┐
│  Chrome Extension (MV3)  │         │      FlowGuard Web App + Backend       │
│                          │         │            (Next.js on Vercel)         │
│  ┌────────────────────┐  │         │                                        │
│  │ content script     │  │  HTTPS  │  ┌──────────────┐   ┌───────────────┐  │
│  │ (chatgpt.com /     │──┼────────▶│  │ Route Handlers│──▶│ AI Extraction │  │
│  │  claude.ai)        │  │  +token │  │  /api/*       │   │ (Anthropic)   │  │
│  │  - DOM extract     │  │         │  └──────┬───────┘   └───────────────┘  │
│  │  - completion det. │  │         │         │                               │
│  └─────────┬──────────┘  │         │         ▼                               │
│  ┌─────────▼──────────┐  │         │  ┌──────────────┐                       │
│  │ popup (UI states)  │  │         │  │ Drizzle / DB  │──▶ Turso (libSQL)    │
│  └─────────┬──────────┘  │         │  └──────────────┘                       │
│  ┌─────────▼──────────┐  │         │  ┌──────────────┐                       │
│  │ service worker     │  │         │  │ Web App pages │  (Projects, Resume,  │
│  │ (token, fetch,     │  │         │  │ (React/RSC)   │   Settings, Privacy) │
│  │  session state)    │  │         │  └──────────────┘                       │
│  └────────────────────┘  │         │                                        │
└─────────────────────────┘         └──────────────────────────────────────┘
```

**Core data flow (Capture → Resume):**

1. Content script extracts the **recent N messages** (default 8) from the active ChatGPT/Claude conversation DOM (user-triggered, or on detected completion in Auto Capture).
2. Service worker POSTs captured text + metadata to `/api/captures` with the pairing token.
3. Backend stores a transient `CaptureSession`, then calls **AI Extraction** (`/api/captures/{id}/extract`) → structured State (project/focus suggestion + snapshot fields + confidence).
4. Extension shows an **editable preview** (Next Step first). User confirms/edits.
5. On confirm, `/api/snapshots` resolves/creates the Project, saves the `StateSnapshot`, updates `Project.latest_snapshot_id`, returns a `resume_url`.
6. Web app **Resume page** renders the latest snapshot as a short card.

**Key principle enforced in architecture:** captured raw text is used **only transiently** for extraction and is **not persisted by default** (§8, §25). Only structured snapshots are stored.

---

## 3. Folder Structure

Convert the single app into a small npm-workspaces monorepo so the extension and backend share the Snapshot contract.

```
flowguard/                          (rename of focus-todo/ root)
├─ package.json                     # workspaces: ["apps/*", "packages/*"]
├─ PROJECT_CONTEXT.md
├─ MVP_TECHNICAL_PLAN.md
│
├─ packages/
│  └─ shared/                       # shared, framework-free
│     ├─ src/
│     │  ├─ schemas.ts              # Zod schemas: CaptureInput, ExtractedState, SnapshotInput...
│     │  ├─ types.ts                # types inferred from Zod (single source of truth)
│     │  └─ constants.ts            # SUPPORTED_PLATFORMS, DEFAULT_MESSAGE_COUNT=8, field order
│     └─ package.json
│
├─ apps/
│  ├─ web/                          # the current focus-todo Next.js app, repurposed
│  │  ├─ src/
│  │  │  ├─ app/
│  │  │  │  ├─ (marketing)/privacy/page.tsx     # privacy policy (store requirement)
│  │  │  │  ├─ (app)/
│  │  │  │  │  ├─ projects/page.tsx             # project list
│  │  │  │  │  ├─ projects/[id]/page.tsx        # project detail + snapshot history
│  │  │  │  │  ├─ projects/[id]/resume/page.tsx # RESUME (core action)
│  │  │  │  │  └─ settings/page.tsx             # account, extension pairing, data deletion
│  │  │  │  ├─ api/
│  │  │  │  │  ├─ auth/[...nextauth]/route.ts
│  │  │  │  │  ├─ captures/route.ts             # POST create capture
│  │  │  │  │  ├─ captures/[id]/extract/route.ts# POST run extraction
│  │  │  │  │  ├─ snapshots/route.ts            # POST save snapshot
│  │  │  │  │  ├─ snapshots/[id]/route.ts       # PATCH edit / DELETE
│  │  │  │  │  ├─ projects/route.ts             # GET list / POST create
│  │  │  │  │  ├─ projects/[id]/route.ts        # GET / PATCH / DELETE
│  │  │  │  │  ├─ auto-capture-sessions/route.ts
│  │  │  │  │  └─ extension/pair/route.ts       # issue extension token
│  │  │  │  ├─ layout.tsx
│  │  │  │  └─ globals.css
│  │  │  ├─ components/
│  │  │  │  ├─ resume/ResumeCard.tsx            # Next Step → Focus → Why → Decisions → Blockers
│  │  │  │  ├─ resume/SnapshotHistory.tsx
│  │  │  │  ├─ project/ProjectList.tsx
│  │  │  │  └─ snapshot/SnapshotEditor.tsx
│  │  │  ├─ lib/
│  │  │  │  ├─ db/
│  │  │  │  │  ├─ index.ts                      # Drizzle client (libSQL)
│  │  │  │  │  ├─ schema.ts                     # tables
│  │  │  │  │  └─ queries.ts                    # all DB access lives here
│  │  │  │  ├─ ai/
│  │  │  │  │  ├─ client.ts                     # Anthropic client (single entry)
│  │  │  │  │  ├─ prompts.ts                    # all prompts (system prompt static)
│  │  │  │  │  └─ extract.ts                    # extractState(): capture text -> ExtractedState
│  │  │  │  ├─ auth.ts                          # Auth.js config
│  │  │  │  └─ extension-token.ts               # mint/verify pairing tokens
│  │  │  └─ middleware.ts                       # auth gate + CORS for /api/* extension routes
│  │  ├─ drizzle/migrations/
│  │  ├─ drizzle.config.ts
│  │  └─ package.json
│  │
│  └─ extension/                    # NEW — MV3 Chrome extension
│     ├─ src/
│     │  ├─ manifest.json           # MV3, minimal permissions
│     │  ├─ background.ts           # service worker: token, fetch to API, session state
│     │  ├─ popup/                  # popup UI implementing Extension UI States (§16)
│     │  │  ├─ popup.html
│     │  │  └─ popup.ts
│     │  ├─ content/
│     │  │  ├─ index.ts             # injected on supported hosts
│     │  │  ├─ extract-chatgpt.ts   # DOM adapter for chatgpt.com
│     │  │  ├─ extract-claude.ts    # DOM adapter for claude.ai
│     │  │  └─ completion-observer.ts # debounce DOM observer (§21)
│     │  └─ shared/                 # imports packages/shared
│     ├─ vite.config.ts
│     └─ package.json
```

**Folder rules (carried from existing `CLAUDE.md`, updated for FlowGuard):**
- `app/api/` = route handlers only, no business logic.
- `components/` = pure UI; never call DB or AI directly.
- `lib/db/` = all DB access; `lib/ai/` = all AI calls; prompts only in `prompts.ts`.
- No `any`; all API bodies validated with Zod from `packages/shared`.

---

## 4. Database Schema

Drizzle + SQLite. Translates `PROJECT_CONTEXT.md` §12 into concrete tables. List-type snapshot fields (`decisions`, `blockers`) stored as JSON text. IDs are UUIDs (text). Timestamps as integer epoch ms.

```
users              (Auth.js managed)
  id PK, email UNIQUE, name, image, created_at, updated_at
accounts / sessions / verification_tokens   -- Auth.js Drizzle adapter tables

goals
  id PK, user_id FK->users, name, description, created_at, updated_at

projects
  id PK, user_id FK->users, goal_id FK->goals NULL,
  name, description,
  status TEXT  -- 'active' | 'archived'  (default 'active')
  latest_snapshot_id FK->state_snapshots NULL,
  created_at, updated_at
  INDEX (user_id, status)

focuses
  id PK, user_id FK, project_id FK->projects,
  title, description, status, created_at, updated_at
  INDEX (project_id)

state_snapshots
  id PK, user_id FK, project_id FK->projects, focus_id FK->focuses NULL,
  source_platform TEXT,   -- 'chatgpt' | 'claude' | 'manual'
  source_url TEXT NULL,
  capture_mode TEXT,      -- 'manual' | 'auto' | 'manual_paste'
  next_step TEXT,
  last_focus TEXT,
  why TEXT,
  decisions TEXT,         -- JSON string[]  (<=5)
  blockers TEXT,          -- JSON string[]  (<=3)
  progress TEXT,
  context TEXT,
  confidence REAL NULL,   -- 0..1 from extraction, not user-facing required
  created_at, updated_at
  INDEX (project_id, created_at DESC)
  INDEX (user_id)

capture_sessions          -- transient; NO raw captured text persisted
  id PK, user_id FK, project_id FK NULL,
  source_platform, source_url, mode,
  status TEXT,            -- 'created' | 'extracting' | 'extracted' | 'saved' | 'failed' | 'expired'
  message_count INT,
  expires_at,             -- TTL; row cleaned up after extraction/expiry
  created_at, updated_at

extension_tokens          -- pairing tokens for extension auth
  id PK, user_id FK,
  token_hash TEXT,        -- store hash only, never the raw token
  label TEXT,             -- e.g. "Chrome on MacBook"
  last_used_at, revoked_at NULL, created_at
  INDEX (token_hash)
```

**Notes**
- `latest_snapshot_id` is a denormalized pointer so the Project list / Resume page reads one row (matches §5.4 "Project page shows the latest Snapshot").
- **Raw captured text is never a column.** It lives only in the request body during extraction and in the transient `capture_sessions` lifecycle (status only, not the text). This is the privacy backbone (§8, §25).
- `decisions`/`blockers` validated to length limits at the API layer (≤5 / ≤3) to keep Resume short (§32, §33).

---

## 5. Backend API Spec

All routes are Next.js Route Handlers under `apps/web/src/app/api`. Web-app routes authenticate via Auth.js session cookie; extension routes authenticate via **`Authorization: Bearer <extension-token>`**. All bodies validated with shared Zod schemas. All responses scoped to the authenticated `user_id`.

### Capture & Extraction (extension)

**`POST /api/captures`**
```
Body: { source_platform, source_url, capture_mode, message_count, captured_text }
Resp: { capture_id, extraction_status: "created" }
```
Creates a transient `capture_sessions` row. Does **not** persist `captured_text` to a column. Rate-limited per token.

**`POST /api/captures/{capture_id}/extract`**
```
Body: { captured_text }            # text re-sent here, used transiently
Resp: {
  project_suggestion: { matched_project_id?: string, suggested_name: string },
  focus_suggestion: string,
  next_step, why,
  decisions: string[], blockers: string[],
  progress, context,
  confidence: number
}
```
Runs Anthropic extraction (§8 / deliverable 8). Compares `project_suggestion` against the user's existing projects (case-insensitive / embedding-free fuzzy match for MVP) to set `matched_project_id`. Discards captured text after responding.

### Snapshots

**`POST /api/snapshots`**
```
Body: {
  project: { id?: string, create_name?: string },   # confirmed/edited by user
  focus: { id?: string, create_title?: string } | null,
  extracted_state: { next_step, last_focus, why, decisions[], blockers[], progress, context },
  source_platform, source_url?, capture_mode, capture_id?
}
Resp: { snapshot_id, project_id, resume_url }
```
Resolves or creates the Project/Focus, inserts `state_snapshots`, updates `projects.latest_snapshot_id`, marks the capture session `saved`. **This is the only write that persists captured-derived content**, and only after user confirmation (§ Principle 3).

**`PATCH /api/snapshots/{id}`** — edit snapshot fields (web app + extension).
**`DELETE /api/snapshots/{id}`** — delete snapshot; if it was `latest`, recompute pointer.

### Projects

- **`GET /api/projects`** → active projects with `latest_snapshot` summary (for list + Resume).
- **`POST /api/projects`** → `{ name, description, goal_id? }`.
- **`GET /api/projects/{id}`** → project + latest snapshot + snapshot history (titles/times only).
- **`PATCH /api/projects/{id}`** → rename, archive, link goal.
- **`DELETE /api/projects/{id}`** → cascade delete snapshots/focuses (data-deletion requirement).

### Auto Capture session

**`POST /api/auto-capture-sessions`** → `{ source_platform, source_url, project_id? }` → `{ session_id, status: "active" }`. Server-side record that a single conversation is in auto mode; **no background polling server-side** — detection happens in the content script (§21). Used for audit/telemetry and to bind subsequent captures.

### Extension pairing

**`POST /api/extension/pair`** (session-authenticated, from web app "Connect extension" page) → mints a token, returns it **once**, stores only its hash. Listed/revocable in Settings.

### Cross-cutting

- **CORS:** `/api/captures*`, `/api/snapshots`, `/api/auto-capture-sessions` allow the extension origin (`chrome-extension://<id>`); everything else same-origin only.
- **Rate limiting** per token/user on capture + extract (cost + abuse protection).
- **Error contract** maps to extension messages in §26 (`unsupported_page`, `capture_failed`, `extraction_failed`, `project_match_failed`, `network`).

---

## 6. Chrome Extension Architecture (MV3)

### `manifest.json` (minimal permissions — §22)
```jsonc
{
  "manifest_version": 3,
  "name": "FlowGuard",
  "permissions": ["activeTab", "storage", "scripting"],
  "host_permissions": ["https://chatgpt.com/*", "https://claude.ai/*"],
  "background": { "service_worker": "background.js" },
  "action": { "default_popup": "popup.html" },
  "content_scripts": [{
    "matches": ["https://chatgpt.com/*", "https://claude.ai/*"],
    "js": ["content.js"],
    "run_at": "document_idle"
  }]
}
```
- **No `<all_urls>`**, no `tabs`, no broad host permissions. `activeTab` + explicit two-host scope only (§10, §22).
- API host (`https://flowguard.app/*`) added to `host_permissions` only if the service worker needs it for fetch; otherwise rely on CORS. (Decide at implementation; prefer the narrowest that works.)

### Components

1. **Content script** (per supported host): detects platform, runs the right **DOM adapter** (`extract-chatgpt.ts` / `extract-claude.ts`) to read the last N message nodes; never reads other tabs/pages. Hosts the **completion observer** when Auto Capture is on.
2. **Completion observer** (§21): `MutationObserver` on the message container. Mark "streaming" when assistant content grows; mark "complete" when (a) no DOM change for 2–3s **and** (b) the generating/stop UI is gone. Conservative — false negatives preferred. On complete → message popup/badge "AI response ready" (State 5). **Never auto-saves.**
3. **Popup** (`popup.ts`): implements **Extension UI States 1–7** (§16). Renders capture options, the editable snapshot preview (Next Step first), and post-save actions (Resume / View / Capture again).
4. **Service worker** (`background.ts`): holds the pairing token (from `chrome.storage`), performs all `fetch` to the backend, tracks which tab/conversation has Auto Capture active, relays messages between content script and popup.

### Capture pipeline (extension side)
```
content: extractRecentMessages(8)  ->  background: POST /api/captures
      -> POST /api/captures/{id}/extract  ->  popup: render editable preview
      -> user confirms  ->  POST /api/snapshots  ->  popup: "Saved to {Project}"  (State 7)
```

### Data handling (§25)
- Captured text kept **in memory** only; cleared after extraction or cancel.
- `chrome.storage` holds only: pairing token, active-auto-capture flag per conversation, user prefs (default scope). Never conversation content.

---

## 7. Web App Page / Component Structure

| Route | Purpose | Key components |
|---|---|---|
| `/login` | Auth.js sign-in (Google / magic link) | — |
| `/projects` | Active project list; each card shows Next Step from latest snapshot + "Resume" | `ProjectList`, `ProjectCard` |
| `/projects/[id]` | Project detail: latest snapshot + **Thinking Trail** history | `ResumeCard`, `SnapshotHistory` |
| `/projects/[id]/resume` | **The core action.** Card-first Resume per §32–§36 | `ResumeCard` (Next Step → Last Focus → Why → Decisions → Blockers; Progress/Context/History collapsed) |
| `/projects/new` | Create project (manual, per §5.2) | `ProjectForm` |
| `/capture` | **Manual paste fallback** (Phase 1 + §26 fallback): paste convo → extract → edit → save | `SnapshotEditor` |
| `/settings` | Account, **Connect extension** (pairing token), token list/revoke, **delete account/data** | `ExtensionPairing`, `DangerZone` |
| `/privacy` | Privacy policy page (store requirement, §23) | static |

**Resume page rules baked into `ResumeCard`:**
- Next Step visible without scrolling; one verb-first action (§33 §1).
- Decisions ≤5, Blockers ≤3; Progress/Context/History collapsed by default.
- Actions: **Continue** (MVP = open Project Focus page), Capture Again, Edit, View History, Copy as Markdown, Delete (§34).
- Empty state (§37) and stale-project banner (§38).

Server Components fetch data; mutations go through the same `/api/*` handlers used by the extension (one contract).

---

## 8. AI State Extraction Prompt Design

**Mechanism:** Anthropic Messages API with a **forced tool** (`tool_choice: { type: "tool", name: "emit_state" }`) whose `input_schema` is the `ExtractedState` JSON schema. This guarantees structured output without brittle JSON-string parsing. **System prompt is static and prompt-cached** (per `CLAUDE.md` rule + cost control).

**`emit_state` tool input schema** (mirrors §20 / §12):
```
project_suggestion (string), focus_suggestion (string),
next_step (string), why (string),
decisions (string[], max 5), blockers (string[], max 3),
progress (string), context (string),
confidence (number 0..1)
```

**System prompt (static, cached) — encodes §39 + §40:**
```
You convert a captured AI-tool conversation into a concise, resumable project STATE
for FlowGuard. Your output helps a user return to work in 30 seconds.

Rules:
- next_step: ONE concrete action, starts with a verb, doable now. Never vague
  ("continue", "think about it" are forbidden).
- Keep every field short. Decisions <=5 bullets, blockers <=3, only UNRESOLVED blockers.
- Extract decisions, not all details. Do not summarize the whole conversation.
- focus_suggestion: short and specific (e.g. "Designing Auto Capture"), never generic
  ("Working", "AI", "Project").
- Do NOT invent facts. Use only the provided conversation. Prefer uncertainty over
  hallucination; lower the confidence score when unsure.
- Do not include raw/long original text. Output compressed STATE only.
- project_suggestion: infer the ongoing workstream the user is continuing.
```

**User message (per request):** the captured messages (default last 8), plus light metadata (`source_platform`, `capture_mode`) and, for project matching, the user's existing project names (names only — minimal data, per `CLAUDE.md` rule).

**Model & cost:** `claude-haiku-4-5` default. Cap `max_tokens` low (state is short). Cached system prompt → most input tokens are cache hits. Token estimate noted in `prompts.ts` per the existing convention.

**Project matching:** for MVP, fuzzy-match `project_suggestion` against the user's project names server-side (normalized string match). If matched → return `matched_project_id`; else suggest "Create new". (Embeddings deferred post-MVP.)

---

## 9. Security & Privacy Design

Privacy is the product's spine (§9). Concrete measures:

1. **Conversation-scoped capture only.** No `<all_urls>`, no `tabs` permission, content script injected on `chatgpt.com`/`claude.ai` only. Auto Capture binds to one tab/conversation; the observer never reads other tabs.
2. **No raw conversation persistence by default** (§8). Captured text exists only in request bodies + extension memory; never a DB column. `capture_sessions` stores status/metadata, not text, with a TTL.
3. **Confirm before save** (Principle 3): the only persistence of derived content is `POST /api/snapshots`, reached only after explicit user confirmation in the preview.
4. **Extension auth via pairing token, not shared cookies:**
   - User clicks "Connect extension" in Settings → backend mints a random token, returns it **once**, stores only `sha256(token)`.
   - Extension stores the token in `chrome.storage`; sends it as a Bearer token.
   - Tokens are listed and **revocable** in Settings; `last_used_at` shown.
   - Avoids fragile cross-origin httpOnly-cookie flows and keeps store reviewers happy.
5. **User-owned data + easy deletion** (Principle 6): every query scoped by `user_id`; Settings offers delete Snapshot / Project / **entire account** (cascade).
6. **Visible capture indicators** (§16 State 4): active Auto Capture shows a badge + popup banner; never hidden capture.
7. **Privacy-safe logging** (§7 backend): never log captured text or extracted snapshot bodies; log only IDs, platform, status, timing. Production logs separated from any dev-only capture inspection (§8).
8. **Transport & secrets:** HTTPS only; `ANTHROPIC_API_KEY` server-side only (never shipped to extension/client); CORS restricted to the extension origin for capture routes; rate limiting on capture/extract.
9. **No remote code execution** in the extension (MV3 compliance); all logic bundled.
10. **Anthropic data use:** disclose in privacy policy that captured text is sent to Anthropic for extraction and is not used for training (per API terms); state that FlowGuard stores only structured state.

---

## 10. Chrome Web Store Readiness Checklist

From §10 / §23 — track these before submission:

- [ ] **Manifest V3**.
- [ ] Permissions minimal: `activeTab`, `storage`, `scripting`; host scope limited to `https://chatgpt.com/*` and `https://claude.ai/*`. **No `<all_urls>`, no `tabs`.**
- [ ] In-extension **permission explanation** ("FlowGuard needs access to ChatGPT and Claude pages only to capture AI conversations you choose to save.").
- [ ] **Privacy policy** page live (`/privacy`) and linked in the store listing.
- [ ] Privacy policy explains: what is captured, when, what is saved, that full chats are **not** stored by default, that text is sent to Anthropic for processing and **not** used for training, how to delete data, supported platforms.
- [ ] **Visible capture indicator** when Auto Capture is active (State 4 badge).
- [ ] User can **disable Auto Capture** at any time; user can **delete saved data**.
- [ ] **No remote code**, no hidden capture, no unrelated-page access, no full-conversation auto-save.
- [ ] Accurate data-collection disclosure in the store's data-safety form.
- [ ] Store listing assets: icons, screenshots of the capture → preview → resume flow, short description matching the differentiation sentence.

---

## 11. MVP Development Phases

Aligned with `PROJECT_CONTEXT.md` §42, but sequenced to de-risk auth/contract early.

**Phase 0 — Repurpose scaffold (foundation)**
- Convert `focus-todo/` → `flowguard/` npm-workspaces monorepo; create `packages/shared` (Zod schemas/types) and `apps/web`.
- Remove todo placeholders; rewrite `CLAUDE.md` for FlowGuard.
- Implement Drizzle schema + first migration; Auth.js (Google + magic link).

**Phase 1 — Core value loop, manual paste only (validate State + Resume)**
- Projects CRUD, `/capture` manual paste, AI extraction (`/api/captures` + `/extract`), editable preview, `/api/snapshots`, **Resume page**, snapshot history, edit/delete.
- Goal: prove the State→Resume value before touching the extension. Hits §42 Phase 1.

**Phase 2 — Chrome extension (reduce friction)**
- MV3 scaffold, pairing-token flow, popup UI States 1–7, ChatGPT + Claude DOM adapters, manual capture, confirm-before-save, open Resume from extension.
- Goal: §42 Phase 2 + §27 acceptance criteria 1, 2, 5–10.

**Phase 3 — Auto Capture this conversation**
- Completion observer (§21), Auto Capture toggle + active badge, "AI response ready" prompt (State 5), conversation-scoped session binding.
- Goal: §27 acceptance criteria 3–4; privacy boundaries verified.

**Phase 4 — Polish & store submission**
- Privacy policy, stale-project banner (§38), empty states (§37), Copy-as-Markdown, rate limiting, telemetry for success metrics (§13), Chrome Web Store packaging via the checklist (§10).

**Deferred (explicitly not MVP):** Cursor/Gemini/VSCode, multi-AI unified memory (§42 Phase 3), attention-recovery/notifications (§42 Phase 4), mobile/desktop, teams, calendar, saving full AI text.

---

## 12. Risks & Mitigations

| # | Risk | Mitigation |
|---|---|---|
| 1 | **DOM extraction breaks** when ChatGPT/Claude change markup | Isolate per-platform adapters (`extract-chatgpt.ts`, `extract-claude.ts`) behind one interface; conservative selectors; always offer **manual paste fallback** (§26). Version-test adapters. |
| 2 | **Auto Capture feels like monitoring** (Risk 2) | Conversation-scoped only, no `tabs`/`<all_urls>`, visible badge, never reads other tabs; clear copy. |
| 3 | **Completion detection false positives** (§21) | Debounce 2–3s + require generating-UI gone; conservative (prefer false negative); manual "Capture now" always available. |
| 4 | **AI extraction inaccurate / hallucinated** (Risk 3) | Forced tool schema, strict "don't invent" prompt, `confidence` score, mandatory user confirmation + easy edit, short fields. |
| 5 | **Extension ↔ backend auth complexity** | Pairing-token approach (no cross-origin cookie fragility); revocable tokens; store hash only. |
| 6 | **Resume becomes a long report** (Risk 4) | Enforce field limits at API (decisions ≤5, blockers ≤3); Next Step first; Progress/Context/History collapsed. |
| 7 | **Feels like another Todo app** (Risk 5, constraint #1) | Lead with Resume + State; no task lists/checkboxes; rewrite the todo-framed `CLAUDE.md`; remove todo placeholders. |
| 8 | **Store rejection** (Risk 6) | Follow §10 checklist from day one; minimal permissions; privacy policy + accurate disclosures before submit. |
| 9 | **Privacy leak via logs** | Never log captured text/snapshot bodies; IDs + status only; transient capture sessions with TTL. |
| 10 | **AI cost creep** | Haiku 4.5 + cached static system prompt + low `max_tokens` + default 8-message scope + per-user rate limits. |
| 11 | **Scope creep into deferred features** | Treat §43 constraints as guardrails; this plan's "Deferred" list is the boundary. |

---

## Open Decisions for You to Confirm

1. **Repo restructure:** OK to convert `focus-todo/` into the `flowguard/` monorepo (`apps/web` + `apps/extension` + `packages/shared`) and rewrite the todo-oriented `CLAUDE.md`? (Alternative: keep web app as a single non-workspace app and duplicate the Snapshot types into the extension.)
2. **Web auth provider:** Google OAuth + email magic link via Auth.js — acceptable, or prefer one only?
3. **Extraction model:** start on `claude-haiku-4-5` (cheap/fast) and only escalate to `claude-sonnet-4-6` if quality testing requires — agree?
4. **Extension auth:** pairing-token model (recommended) vs. shared-cookie session — confirm pairing token.

No code will be written until you confirm. On approval, I'd start with **Phase 0** (monorepo + schema + auth) and stop for review before Phase 1.
```

