# @flowguard/extension

FlowGuard Chrome extension (Manifest V3).

**Status: placeholder.** This workspace reserves the structure; it is implemented in
**Phase 2** of the MVP plan (see `../../MVP_TECHNICAL_PLAN.md` §6, §11). No extension code
exists yet.

## Planned scope (Phase 2+)
- MV3, minimal permissions: `activeTab`, `storage`, `scripting`; hosts limited to
  `https://chatgpt.com/*` and `https://claude.ai/*`. No `<all_urls>`.
- Manual Capture + conversation-scoped Auto Capture, confirm-before-save.
- DOM adapters for ChatGPT and Claude; debounce-based completion detection.
- Authenticates to the FlowGuard API via revocable **pairing tokens**.
- Imports domain contracts from `@flowguard/shared`.

## Privacy boundaries (non-negotiable)
Conversation-scoped capture only; raw captured text kept in memory and cleared after
extraction; structured State only; visible Auto Capture indicator. See `PROJECT_CONTEXT.md`
§9, §15, §25.
