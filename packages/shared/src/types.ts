// Types inferred from the Zod contracts — the single source of truth for domain shapes.
// Import these in apps/web and apps/extension instead of redefining interfaces.

import type { z } from "zod";
import type {
  captureSessionSchema,
  createProjectInputSchema,
  extractRequestSchema,
  extractedStateSchema,
  focusSchema,
  progressStateSchema,
  progressUpdateSchema,
  projectSchema,
  resumeCardSchema,
  saveProgressRequestSchema,
  sessionSchema,
  stateSnapshotSchema,
} from "./schemas";

export type Project = z.infer<typeof projectSchema>;
export type CreateProjectInput = z.infer<typeof createProjectInputSchema>;
export type Focus = z.infer<typeof focusSchema>;
export type StateSnapshot = z.infer<typeof stateSnapshotSchema>;
export type CaptureSession = z.infer<typeof captureSessionSchema>;

// Direction Update D6 — the simplified model: Project → Session → ProgressUpdate → ResumeCard.
export type Session = z.infer<typeof sessionSchema>;
export type ProgressUpdate = z.infer<typeof progressUpdateSchema>;
export type ResumeCard = z.infer<typeof resumeCardSchema>;

/** AI extraction result (PROJECT_CONTEXT §20). */
export type ExtractedState = z.infer<typeof extractedStateSchema>;

// API request contracts.
export type ExtractRequest = z.infer<typeof extractRequestSchema>;
export type ProgressState = z.infer<typeof progressStateSchema>;
export type SaveProgressRequest = z.infer<typeof saveProgressRequestSchema>;
