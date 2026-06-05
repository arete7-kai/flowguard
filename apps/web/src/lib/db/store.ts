// In-memory store for the Phase 1 MVP loop.
//
// Phase 1 deliberately uses volatile local storage (allowed by the task) so the
// core Project → State → Resume loop isn't blocked on DB wiring. A Drizzle/Turso
// backend replaces this later without changing the @flowguard/shared contracts.
//
// PRIVACY: this store NEVER holds raw pasted conversation text — only structured
// Project and StateSnapshot records (PROJECT_CONTEXT §8, §25).
//
// `globalThis` keeps the data alive across Next.js dev HMR reloads (single process).

import { randomUUID } from "node:crypto";
import type {
  CaptureMode,
  CreateProjectInput,
  EditableState,
  Project,
  SourcePlatform,
  StateSnapshot,
} from "@flowguard/shared";

type Store = {
  projects: Map<string, Project>;
  snapshots: Map<string, StateSnapshot>;
};

const globalRef = globalThis as unknown as { __flowguardStore?: Store };
const store: Store = globalRef.__flowguardStore ?? {
  projects: new Map(),
  snapshots: new Map(),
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
    latest_snapshot_id: null,
    created_at: ts,
    updated_at: ts,
  };
  store.projects.set(project.id, project);
  return project;
}

// --- Snapshots -------------------------------------------------------------

export function listSnapshots(
  userId: string,
  projectId: string,
): StateSnapshot[] {
  return [...store.snapshots.values()]
    .filter((s) => s.user_id === userId && s.project_id === projectId)
    .sort((a, b) => b.created_at - a.created_at);
}

export function getLatestSnapshot(
  userId: string,
  projectId: string,
): StateSnapshot | undefined {
  return listSnapshots(userId, projectId)[0];
}

export type SaveSnapshotArgs = {
  userId: string;
  projectId: string;
  sourcePlatform: SourcePlatform;
  captureMode: CaptureMode;
  confidence?: number | null;
  state: EditableState;
};

export function saveSnapshot(args: SaveSnapshotArgs): StateSnapshot {
  const project = getProject(args.userId, args.projectId);
  if (!project) throw new Error("Project not found");

  const ts = now();
  const snapshot: StateSnapshot = {
    id: randomUUID(),
    user_id: args.userId,
    project_id: project.id,
    focus_id: null,
    source_platform: args.sourcePlatform,
    source_url: null,
    capture_mode: args.captureMode,
    next_step: args.state.next_step,
    last_focus: args.state.last_focus,
    why: args.state.why,
    decisions: args.state.decisions,
    blockers: args.state.blockers,
    progress: args.state.progress,
    context: args.state.context,
    confidence: args.confidence ?? null,
    created_at: ts,
    updated_at: ts,
  };
  store.snapshots.set(snapshot.id, snapshot);
  store.projects.set(project.id, {
    ...project,
    latest_snapshot_id: snapshot.id,
    updated_at: ts,
  });
  return snapshot;
}
