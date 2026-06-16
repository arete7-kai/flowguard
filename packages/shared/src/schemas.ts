// FlowGuard shared Zod contracts.
//
// These schemas are the single source of truth for the domain objects defined in
// PROJECT_CONTEXT.md §12 and §20. They are shared by:
//   - apps/web      (API request/response validation + DB record shapes)
//   - apps/extension (capture payloads + snapshot preview)
//
// Field names use snake_case to match the documented API spec (MVP plan §5) and the
// AI extraction tool output (PROJECT_CONTEXT §20), so one contract covers wire + AI.
//
// Phase 0 note: contracts only. No feature logic, no DB access, no AI calls here.

import { z } from "zod";
import {
  CAPTURE_MODES,
  CAPTURE_SESSION_STATUSES,
  FOCUS_STATUSES,
  MAX_BLOCKERS,
  MAX_DECISIONS,
  PROGRESS_UPDATE_TYPES,
  PROJECT_STATUSES,
  SESSION_STATUSES,
  SOURCE_PLATFORMS,
} from "./constants";

const id = z.string().min(1);
const epochMs = z.number().int().nonnegative();
// Source conversation URL (e.g. a chatgpt.com / claude.ai thread). Kept permissive
// on purpose — over-strict URL validation could reject valid provider URLs.
const url = z.string().min(1);

export const sourcePlatformSchema = z.enum(SOURCE_PLATFORMS);
export const captureModeSchema = z.enum(CAPTURE_MODES);
export const projectStatusSchema = z.enum(PROJECT_STATUSES);
export const focusStatusSchema = z.enum(FOCUS_STATUSES);
export const captureSessionStatusSchema = z.enum(CAPTURE_SESSION_STATUSES);
export const sessionStatusSchema = z.enum(SESSION_STATUSES);
export const progressUpdateTypeSchema = z.enum(PROGRESS_UPDATE_TYPES);

// --- Project (PROJECT_CONTEXT §5.2, §12) -----------------------------------
// Project is REQUIRED for every snapshot; Goal is optional in MVP.
export const projectSchema = z.object({
  id,
  user_id: id,
  goal_id: id.nullable(),
  name: z.string().min(1).max(120),
  description: z.string().max(2000).default(""),
  status: projectStatusSchema.default("active"),
  latest_snapshot_id: id.nullable(),
  created_at: epochMs,
  updated_at: epochMs,
});

export const createProjectInputSchema = z.object({
  name: z.string().min(1).max(120),
  description: z.string().max(2000).optional(),
  goal_id: id.nullable().optional(),
});

// --- Focus (PROJECT_CONTEXT §5.3, §12) -------------------------------------
// Focus is AI-suggested and user-confirmed. Short and specific.
export const focusSchema = z.object({
  id,
  user_id: id,
  project_id: id,
  title: z.string().min(1).max(120),
  description: z.string().max(1000).default(""),
  status: focusStatusSchema.default("active"),
  created_at: epochMs,
  updated_at: epochMs,
});

// --- StateSnapshot (PROJECT_CONTEXT §5.4, §12) -----------------------------
// next_step is FIRST by product rule (§5.4 "Important Ordering", §32).
export const stateSnapshotSchema = z.object({
  id,
  user_id: id,
  project_id: id,
  focus_id: id.nullable(),
  source_platform: sourcePlatformSchema,
  source_url: url.nullable(),
  capture_mode: captureModeSchema,
  next_step: z.string().max(500),
  last_focus: z.string().max(300),
  why: z.string().max(800),
  decisions: z.array(z.string().max(300)).max(MAX_DECISIONS),
  blockers: z.array(z.string().max(300)).max(MAX_BLOCKERS),
  progress: z.string().max(1500),
  context: z.string().max(1500),
  confidence: z.number().min(0).max(1).nullable(),
  created_at: epochMs,
  updated_at: epochMs,
});

// --- CaptureSession (PROJECT_CONTEXT §12, §25) -----------------------------
// Transient by design: tracks status/metadata of a capture, never raw chat text.
export const captureSessionSchema = z.object({
  id,
  user_id: id,
  project_id: id.nullable(),
  source_platform: sourcePlatformSchema,
  source_url: url.nullable(),
  mode: captureModeSchema,
  status: captureSessionStatusSchema,
  message_count: z.number().int().positive(),
  expires_at: epochMs,
  created_at: epochMs,
  updated_at: epochMs,
});

// --- AI extraction result (PROJECT_CONTEXT §20) ----------------------------
// Exactly what the extraction model emits via forced tool-use. The user reviews
// and edits this before any snapshot is saved (Privacy Principle 3).
export const extractedStateSchema = z.object({
  project_suggestion: z.string().max(120),
  focus_suggestion: z.string().max(120),
  next_step: z.string().max(500),
  why: z.string().max(800),
  decisions: z.array(z.string().max(300)).max(MAX_DECISIONS),
  blockers: z.array(z.string().max(300)).max(MAX_BLOCKERS),
  progress: z.string().max(1500),
  context: z.string().max(1500),
  confidence: z.number().min(0).max(1),
});

// --- Session (Direction Update D6) -----------------------------------------
// One Start→Pause/End tracking span. The manual-paste web flow records a single
// `ended` session per save; the extension drives `tracking`/`paused` in Phase 2.
export const sessionSchema = z.object({
  id,
  user_id: id,
  project_id: id,
  status: sessionStatusSchema,
  started_at: epochMs,
  paused_at: epochMs.nullable(),
  ended_at: epochMs.nullable(),
  source_apps: z.array(sourcePlatformSchema), // which AI apps fed this session
  created_at: epochMs,
  updated_at: epochMs,
});

// --- ProgressUpdate (Direction Update D6) ----------------------------------
// The unit of saved work — replaces the single StateSnapshot. One typed item:
// a decision, a next step, a blocker, or a meaningful progress note. Raw text is
// never stored here (PROJECT_CONTEXT §8, §25).
export const progressUpdateSchema = z.object({
  id,
  user_id: id,
  project_id: id,
  session_id: id,
  type: progressUpdateTypeSchema,
  content: z.string().max(500),
  next_step: z.string().max(500).nullable(), // optional next step tied to this update
  source_app: sourcePlatformSchema,
  created_at: epochMs,
});

// --- ResumeCard (Direction Update D6) --------------------------------------
// DERIVED per Project from its ProgressUpdates — not a stored row. Next Step
// first (PROJECT_CONTEXT §32). Why / Last Focus / Context are intentionally not
// part of the simplified model.
export const resumeCardSchema = z.object({
  project_id: id,
  next_step: z.string().nullable(),
  why: z.string().nullable(), // system-generated; answers "why was I doing this?"
  latest_progress: z.string().nullable(),
  decisions: z.array(z.string()).max(MAX_DECISIONS),
  blockers: z.array(z.string()).max(MAX_BLOCKERS),
  updated_at: epochMs.nullable(),
});

// --- API request contracts (manual-paste web loop) -------------------------

// POST /api/extract — raw pasted text is transient: used for extraction only,
// never persisted (PROJECT_CONTEXT §8, §25).
export const extractRequestSchema = z.object({
  raw_text: z.string().min(1).max(100_000),
  source_platform: sourcePlatformSchema.default("manual"),
  existing_project_names: z.array(z.string().max(120)).max(500).optional(),
});

// The user-confirmed progress fields fanned into ProgressUpdates (next_step first).
// A subset of the extractor output — Why / Last Focus / Context are dropped by the
// simplified model.
export const progressStateSchema = stateSnapshotSchema.pick({
  next_step: true,
  why: true, // system-generated by the extractor, not a required user input
  decisions: true,
  blockers: true,
  progress: true,
});

// POST /api/progress — saves typed ProgressUpdates, after user confirmation.
export const saveProgressRequestSchema = z.object({
  project_id: id,
  source_platform: sourcePlatformSchema,
  state: progressStateSchema,
});
