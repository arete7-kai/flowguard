// FlowGuard shared constants.
// Source of truth for product behavior: PROJECT_CONTEXT.md.

/** AI platforms the Chrome extension can capture from in the MVP (PROJECT_CONTEXT §10, §15). */
export const SUPPORTED_PLATFORMS = ["chatgpt", "claude"] as const;
export type SupportedPlatform = (typeof SUPPORTED_PLATFORMS)[number];

/**
 * Where a snapshot's source content came from. Includes "manual" for snapshots
 * created via the web app paste fallback (PROJECT_CONTEXT §42 Phase 1).
 */
export const SOURCE_PLATFORMS = ["chatgpt", "claude", "manual"] as const;
export type SourcePlatform = (typeof SOURCE_PLATFORMS)[number];

/**
 * How a capture was triggered (PROJECT_CONTEXT §15):
 * - "manual"       → user clicked Capture in the extension
 * - "auto"         → conversation-scoped Auto Capture, confirmed by user
 * - "manual_paste" → user pasted a conversation into the web app
 */
export const CAPTURE_MODES = ["manual", "auto", "manual_paste"] as const;
export type CaptureMode = (typeof CAPTURE_MODES)[number];

export const PROJECT_STATUSES = ["active", "archived"] as const;
export type ProjectStatus = (typeof PROJECT_STATUSES)[number];

/**
 * Tracking-session lifecycle (PROJECT_CONTEXT "Direction Update" D6). A Session is
 * one Start→Pause/End span. The manual-paste web flow creates one `ended` session
 * per save; the extension will drive `tracking`/`paused` later (Phase 2).
 */
export const SESSION_STATUSES = ["tracking", "paused", "ended"] as const;
export type SessionStatus = (typeof SESSION_STATUSES)[number];

/**
 * The kinds of structured progress FlowGuard saves (PROJECT_CONTEXT "Direction
 * Update" D5/D6). Only these are persisted — never raw conversation text.
 */
export const PROGRESS_UPDATE_TYPES = [
  "decision",
  "next_step",
  "blocker",
  "progress",
  // System-generated only (from the extractor) — answers "why was I doing this?"
  // on the ResumeCard. Never a required user input; Focus stays out of MVP.
  "why",
] as const;
export type ProgressUpdateType = (typeof PROGRESS_UPDATE_TYPES)[number];

export const FOCUS_STATUSES = ["active", "done", "archived"] as const;
export type FocusStatus = (typeof FOCUS_STATUSES)[number];

/** Transient capture lifecycle (PROJECT_CONTEXT §12 CaptureSession). */
export const CAPTURE_SESSION_STATUSES = [
  "created",
  "extracting",
  "extracted",
  "saved",
  "failed",
  "expired",
] as const;
export type CaptureSessionStatus = (typeof CAPTURE_SESSION_STATUSES)[number];

/** Default capture scope — recent messages only (PROJECT_CONTEXT §17). */
export const DEFAULT_MESSAGE_COUNT = 8;

/** Resume must stay short: keep Decisions ≤5 and Blockers ≤3 (PROJECT_CONTEXT §33). */
export const MAX_DECISIONS = 5;
export const MAX_BLOCKERS = 3;

/**
 * Resume page information priority — Next Step ALWAYS first (PROJECT_CONTEXT §32).
 * UI rendering order for the resume card's primary fields.
 */
export const SNAPSHOT_FIELD_ORDER = [
  "next_step",
  "last_focus",
  "why",
  "decisions",
  "blockers",
  "progress",
  "context",
] as const;
