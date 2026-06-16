// In-memory store for the model-validation increment.
//
// Holds the simplified model: Project → Session → ProgressUpdate → ResumeCard
// (PROJECT_CONTEXT "Direction Update" D6). Volatile local storage keeps the loop
// unblocked on DB wiring; a Drizzle/Turso backend replaces these internals later
// behind the same functions.
//
// PRIVACY: this store NEVER holds raw pasted conversation text — only structured
// Project / Session / ProgressUpdate records (PROJECT_CONTEXT §8, §25).
//
// `globalThis` keeps the data alive across Next.js dev HMR reloads (single process).

import { randomUUID } from "node:crypto";
import {
  type CreateProjectInput,
  MAX_BLOCKERS,
  MAX_DECISIONS,
  type ProgressState,
  type ProgressUpdate,
  type Project,
  type ResumeCard,
  type Session,
  type SourcePlatform,
} from "@flowguard/shared";

type Store = {
  projects: Map<string, Project>;
  sessions: Map<string, Session>;
  progressUpdates: Map<string, ProgressUpdate>;
};

const globalRef = globalThis as unknown as { __flowguardStore?: Store };
const store: Store = globalRef.__flowguardStore ?? {
  projects: new Map(),
  sessions: new Map(),
  progressUpdates: new Map(),
};
if (!globalRef.__flowguardStore) globalRef.__flowguardStore = store;

const now = (): number => Date.now();

// --- Projects --------------------------------------------------------------

export function listProjects(userId: string): Project[] {
  return [...store.projects.values()]
    .filter((p) => p.user_id === userId && p.status === "active")
    .sort((a, b) => b.updated_at - a.updated_at);
}

export function getProject(userId: string, id: string): Project | undefined {
  const project = store.projects.get(id);
  return project && project.user_id === userId ? project : undefined;
}

export function createProject(
  userId: string,
  input: CreateProjectInput,
): Project {
  const ts = now();
  const project: Project = {
    id: randomUUID(),
    user_id: userId,
    goal_id: input.goal_id ?? null,
    name: input.name,
    description: input.description ?? "",
    status: "active",
    // Legacy field in the Project contract; the Session model derives Resume from
    // ProgressUpdates instead, so this stays null (see Direction Update U3).
    latest_snapshot_id: null,
    created_at: ts,
    updated_at: ts,
  };
  store.projects.set(project.id, project);
  return project;
}

// --- Progress updates ------------------------------------------------------

/**
 * Fan a user-confirmed ExtractedState (subset) into typed ProgressUpdates.
 * One `next_step`, one `progress`, and one update per decision/blocker.
 * Empty fields produce nothing — saving may legitimately yield zero updates.
 */
function buildProgressUpdates(
  base: {
    userId: string;
    projectId: string;
    sessionId: string;
    sourceApp: SourcePlatform;
    ts: number;
  },
  state: ProgressState,
): ProgressUpdate[] {
  const updates: ProgressUpdate[] = [];
  const mk = (
    type: ProgressUpdate["type"],
    content: string,
  ): ProgressUpdate => ({
    id: randomUUID(),
    user_id: base.userId,
    project_id: base.projectId,
    session_id: base.sessionId,
    type,
    content,
    next_step: null,
    source_app: base.sourceApp,
    created_at: base.ts,
  });

  const nextStep = state.next_step.trim();
  if (nextStep) updates.push(mk("next_step", nextStep));
  const why = state.why.trim();
  if (why) updates.push(mk("why", why));
  for (const d of state.decisions) {
    const v = d.trim();
    if (v) updates.push(mk("decision", v));
  }
  for (const b of state.blockers) {
    const v = b.trim();
    if (v) updates.push(mk("blocker", v));
  }
  const progress = state.progress.trim();
  if (progress) updates.push(mk("progress", progress));

  return updates;
}

export type SaveProgressArgs = {
  userId: string;
  projectId: string;
  sourcePlatform: SourcePlatform;
  state: ProgressState;
};

/**
 * Persist one manual-paste save: records a single `ended` Session and the typed
 * ProgressUpdates fanned from the confirmed state. Bumps the project's updated_at.
 */
export function saveProgress(args: SaveProgressArgs): {
  session: Session;
  updates: ProgressUpdate[];
} {
  const project = getProject(args.userId, args.projectId);
  if (!project) throw new Error("Project not found");

  const ts = now();
  const session: Session = {
    id: randomUUID(),
    user_id: args.userId,
    project_id: project.id,
    status: "ended",
    started_at: ts,
    paused_at: null,
    ended_at: ts,
    source_apps: [args.sourcePlatform],
    created_at: ts,
    updated_at: ts,
  };
  store.sessions.set(session.id, session);

  const updates = buildProgressUpdates(
    {
      userId: args.userId,
      projectId: project.id,
      sessionId: session.id,
      sourceApp: args.sourcePlatform,
      ts,
    },
    args.state,
  );
  for (const u of updates) store.progressUpdates.set(u.id, u);

  store.projects.set(project.id, { ...project, updated_at: ts });

  return { session, updates };
}

/** All progress updates for a project, newest first. */
export function listProgressUpdates(
  userId: string,
  projectId: string,
): ProgressUpdate[] {
  return [...store.progressUpdates.values()]
    .filter((u) => u.user_id === userId && u.project_id === projectId)
    .sort((a, b) => b.created_at - a.created_at);
}

// --- ResumeCard (derived) --------------------------------------------------

/** Keep most-recent-first uniqueness by content (case-insensitive), capped. */
function dedupeRecent(items: string[], max: number): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of items) {
    const key = item.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(item);
    if (out.length >= max) break;
  }
  return out;
}

/**
 * Aggregate a project's ProgressUpdates into a ResumeCard (Direction Update D6):
 * latest next step + latest progress + recent unique decisions/blockers.
 * Next Step is the headline (PROJECT_CONTEXT §32).
 */
export function getResumeCard(userId: string, projectId: string): ResumeCard {
  const updates = listProgressUpdates(userId, projectId); // newest first
  const latestOf = (type: ProgressUpdate["type"]) =>
    updates.find((u) => u.type === type)?.content ?? null;

  return {
    project_id: projectId,
    next_step: latestOf("next_step"),
    why: latestOf("why"),
    latest_progress: latestOf("progress"),
    decisions: dedupeRecent(
      updates.filter((u) => u.type === "decision").map((u) => u.content),
      MAX_DECISIONS,
    ),
    blockers: dedupeRecent(
      updates.filter((u) => u.type === "blocker").map((u) => u.content),
      MAX_BLOCKERS,
    ),
    updated_at: updates[0]?.created_at ?? null,
  };
}
