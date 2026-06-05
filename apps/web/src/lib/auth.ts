// Minimal stubbed auth for Phase 1 (single local user).
// Real auth (email magic link) arrives in a later phase — see MVP_TECHNICAL_PLAN.md §1.
// Every store query is still scoped by this user id so the data model stays correct.

export const LOCAL_USER_ID = "local-user";

export function getCurrentUserId(): string {
  return LOCAL_USER_ID;
}
