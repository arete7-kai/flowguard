// Types inferred from the Zod contracts — the single source of truth for domain shapes.
// Import these in apps/web and apps/extension instead of redefining interfaces.

import type { z } from "zod";
import type {
  captureSessionSchema,
  createProjectInputSchema,
  editableStateSchema,
  extractRequestSchema,
  extractedStateSchema,
  focusSchema,
  projectSchema,
  saveSnapshotRequestSchema,
  stateSnapshotSchema,
} from "./schemas";

export type Project = z.infer<typeof projectSchema>;
export type CreateProjectInput = z.infer<typeof createProjectInputSchema>;
export type Focus = z.infer<typeof focusSchema>;
export type StateSnapshot = z.infer<typeof stateSnapshotSchema>;
export type CaptureSession = z.infer<typeof captureSessionSchema>;

/** AI extraction result (PROJECT_CONTEXT §20). */
export type ExtractedState = z.infer<typeof extractedStateSchema>;

// API request contracts (Phase 1).
export type ExtractRequest = z.infer<typeof extractRequestSchema>;
export type EditableState = z.infer<typeof editableStateSchema>;
export type SaveSnapshotRequest = z.infer<typeof saveSnapshotRequestSchema>;
