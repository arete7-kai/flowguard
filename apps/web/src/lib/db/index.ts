// Data access entrypoint. Phase 1 uses an in-memory store (see ./store).
// A Drizzle/Turso backend will replace the store internals later behind these same functions.
export * from "./store";
