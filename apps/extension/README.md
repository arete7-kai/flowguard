# @flowguard/extension

FlowGuard Chrome extension (Manifest V3).

**Status: Start/Pause scaffold.** Proves the user-controlled tracking model
(PROJECT_CONTEXT "Direction Update" D2/D3). No build step — plain MV3 static files.

## What works now
- Popup with current status (**paused | tracking**), a Project selector, and
  **Start** / **Pause**.
- **Start requires exactly one Project.** No Focus, Goal, or manual task entry.
- Tracking state persists in `chrome.storage.local` (status, projectId,
  startedAt/pausedAt) — so it works with **no Web App tab open**.
- Projects are mock data behind `loadProjects()`; swap for an authenticated
  `GET {API}/api/projects` (pairing token) in Phase 2 — same `{id, name}` shape.

## Load it
1. `chrome://extensions` → enable **Developer mode**.
2. **Load unpacked** → select this `apps/extension/` directory.
3. Click the FlowGuard toolbar icon.

## Permissions
Only `storage`. No `host_permissions`, no `content_scripts`, no `activeTab`/
`scripting` — nothing can read any page yet. **Paused (and tracking) currently
read no page content at all.**

## Deferred (Phase 2+)
DOM capture on `https://chatgpt.com/*` + `https://claude.ai/*`, completion
detection, automatic saving, the relevance gate, pairing-token auth, and the real
`/api/progress` save path. When added, content scripts stay scoped to those two
hosts only — never `<all_urls>`. Raw page text is never persisted (PROJECT_CONTEXT §8, §25).

## How this maps to the model
`Project → Session → ProgressUpdate → ResumeCard`: the popup owns **Project**
selection and the **Session** lifecycle (Start = `tracking`, Pause = `paused`;
End → an `ended` session comes later). ProgressUpdate creation and ResumeCard
rendering stay server-side / in the Web App.
