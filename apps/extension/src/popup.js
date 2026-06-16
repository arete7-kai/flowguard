// FlowGuard popup — Start/Pause scaffold.
//
// Proves the user-controlled tracking model: the user picks ONE Project and
// toggles tracking with Start/Pause. No Focus, no Goal, no manual task entry
// (PROJECT_CONTEXT "Direction Update" D2/D3).
//
// This stored shape mirrors a `Session` from @flowguard/shared (status +
// startedAt/pausedAt). It is the only thing persisted — NO page text is ever
// read or stored. DOM capture, auto-save, and the relevance gate are deferred.

/** chrome.storage.local key holding the current tracking session. */
const STORAGE_KEY = "flowguard:session";

/** @typedef {{ status: "paused"|"tracking", projectId: string|null, startedAt: number|null, pausedAt: number|null }} TrackingSession */

/** @type {TrackingSession} */
const DEFAULT_SESSION = {
  status: "paused",
  projectId: null,
  startedAt: null,
  pausedAt: null,
};

// --- Projects -------------------------------------------------------------
// Mock for the scaffold. Phase 2 replaces this with an authenticated
// `GET {API}/api/projects` call (via a pairing token) — same {id, name} shape,
// so only this function changes. Works with no Web App tab open.
async function loadProjects() {
  return [
    { id: "demo-flowguard", name: "FlowGuard" },
    { id: "demo-interview", name: "Interview prep" },
    { id: "demo-research", name: "Research paper" },
  ];
}

// --- Storage helpers ------------------------------------------------------
async function getSession() {
  const data = await chrome.storage.local.get(STORAGE_KEY);
  return { ...DEFAULT_SESSION, ...(data[STORAGE_KEY] ?? {}) };
}

async function setSession(session) {
  await chrome.storage.local.set({ [STORAGE_KEY]: session });
}

// --- Rendering ------------------------------------------------------------
const els = {
  status: document.getElementById("status"),
  statusText: document.getElementById("status-text"),
  project: document.getElementById("project"),
  start: document.getElementById("start"),
  pause: document.getElementById("pause"),
  meta: document.getElementById("meta"),
};

function render(session) {
  const tracking = session.status === "tracking";

  els.status.classList.toggle("tracking", tracking);
  els.statusText.textContent = tracking ? "Tracking" : "Paused";

  // The active project can't be changed mid-session — pause to switch.
  els.project.disabled = tracking;
  els.start.disabled = tracking || !els.project.value;
  els.pause.disabled = !tracking;

  if (tracking && session.startedAt) {
    els.meta.textContent = `Started ${new Date(session.startedAt).toLocaleTimeString()}`;
  } else if (session.pausedAt) {
    els.meta.textContent = `Paused ${new Date(session.pausedAt).toLocaleTimeString()}`;
  } else {
    els.meta.textContent = "Pick a project, then Start.";
  }
}

// --- Init + events --------------------------------------------------------
async function init() {
  const [projects, session] = await Promise.all([loadProjects(), getSession()]);

  els.project.innerHTML = "";
  const placeholder = document.createElement("option");
  placeholder.value = "";
  placeholder.textContent = "Select a project…";
  els.project.appendChild(placeholder);
  for (const p of projects) {
    const opt = document.createElement("option");
    opt.value = p.id;
    opt.textContent = p.name;
    els.project.appendChild(opt);
  }
  if (session.projectId) els.project.value = session.projectId;

  render(session);

  els.project.addEventListener("change", () => {
    // Selection only affects the Start gate until the user actually starts.
    els.start.disabled = !els.project.value;
  });

  els.start.addEventListener("click", async () => {
    const projectId = els.project.value;
    if (!projectId) return; // Start requires exactly one Project (D3).
    await setSession({
      status: "tracking",
      projectId,
      startedAt: Date.now(),
      pausedAt: null,
    });
    render(await getSession());
  });

  els.pause.addEventListener("click", async () => {
    const current = await getSession();
    await setSession({
      ...current,
      status: "paused",
      pausedAt: Date.now(),
    });
    render(await getSession());
  });
}

init();
