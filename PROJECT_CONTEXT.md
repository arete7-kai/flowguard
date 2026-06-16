# FlowGuard Project Context

This file is the source of truth for FlowGuard product direction.

Claude Code should read this file before creating any technical plan or writing any code.

Do not change the product direction unless the user explicitly asks.

---

# Direction Update — 2026-06-15 (AUTHORITATIVE; supersedes conflicting sections below)

This section reflects the current product decisions. Where any older section
(notably §5 Core Model, §5.3 Focus, §6 Flows B/C, §12 Data Model, and the
capture-flow specs §15–§21) conflicts with this section, **this section wins.**
Older sections are kept for context but are no longer the spec.

## D1. Platforms — Web App + Chrome Extension only

FlowGuard is a **Web App + Chrome Extension** for now. **No native desktop app**
(macOS/Windows) is planned or implemented in this phase.

## D2. Main UX — user-controlled tracking, not a browser monitor

FlowGuard is a **user-controlled AI work-session tracker**. The user controls
tracking with **Start / Pause**. It is not a passive/global browser monitor.

**Web App responsibilities:** login/auth, project management, progress &
snapshot history, resume views, settings.

**Chrome Extension responsibilities:** daily entry point; Start / Pause tracking;
show current tracking status; select the active Project; listen only on supported
AI work pages; send transient captured context to the backend; show recent saved
progress / resume summary.

**The Web App tab does NOT need to be open** for the extension to work. Once the
user is logged in / paired, the extension operates independently.

## D3. Start flow

On **Start**, the user selects **one active Project** — nothing else.
- Do **not** include Focus in the Start flow.
- Do **not** require Goal, Focus, or a manual task description.
- Focus may be **inferred later** for Resume summaries, but is **not** a required
  user-facing field in MVP.

## D4. Tracking behavior

- **Paused:** the extension must **not** read, listen to, analyze, or save any
  webpage content.
- **Started:** the extension listens **only** on supported AI pages —
  `chatgpt.com` and `claude.ai`.
- Captured raw text is **transient**. Raw conversations are **not persisted by
  default**. Only structured progress is saved.

## D5. Saving behavior — event-triggered, not per message

Do **not** save every message. Save structured progress **only when AI detects a
clear**: Decision, Next Step, Blocker, or meaningful Progress Update.

Also run extraction when the user clicks **Pause** or **End Session / Stop** (if
implemented).

- Clearly relevant content → save structured progress.
- Clearly off-task / distraction content → **ignore** (never saved to the active Project).
- Ambiguous content → ignore for now (optionally a future **Pending Review** queue).

## D6. Simplified MVP domain model

Replace the old `Project → Focus → State Snapshot → Resume` with:

```
Project → Session → ProgressUpdate → ResumeCard
```

**Session**
- `id`, `projectId`
- `status`: `tracking | paused | ended`
- `startedAt`, `pausedAt`, `endedAt`
- `sourceApps`

**ProgressUpdate**
- `id`, `projectId`, `sessionId`
- `type`: `decision | next_step | blocker | progress`
- `content`
- `nextStep` (optional)
- `sourceApp`
- `createdAt`

**ResumeCard** (derived/aggregated per Project, not a stored row)
- `projectId`
- latest meaningful progress
- important decisions
- blockers
- next step
- `updatedAt`

## D7. Hard constraints (unchanged, restated)

FlowGuard is **not** a Todo app, a Notion clone, a screen recorder, a full browser
monitor, or a full chat-history backup. **FlowGuard saves working state, not
conversations.**

---

# 0. Product Summary

## Product Name

FlowGuard

## One-liner

FlowGuard is a thinking-state recovery tool for AI-heavy users.

## Short Slogan

Never lose your train of thought again.

## Chinese Description

FlowGuard 是一个面向 AI 重度用户的思维状态恢复工具，帮助用户在 AI 等待、走神、长项目切换后快速回到原来的工作状态。

---

# 1. Core Product Thesis

AI tools increase productivity, but they also create a new productivity problem:

Users lose thinking continuity.

AI-heavy users now work through ChatGPT, Claude, Cursor, Gemini, and other AI tools. They ask questions, wait for responses, receive long answers, switch between tabs, and return later with weakened context.

The problem is not just task management.

The deeper problem is:

Users forget their thinking state.

FlowGuard solves this by converting AI-heavy work sessions into short, structured, resumable project states.

FlowGuard helps users answer:

1. What was I working on?
2. Why was I doing it?
3. What did I already decide?
4. What was blocked?
5. What should I do next?

The product should help users resume a project in 30 seconds.

---

# 2. Target Users

## Primary MVP Users

FlowGuard MVP targets:

* AI-heavy students
* Developers
* Job seekers
* Technical founders
* Researchers

## User Characteristics

These users usually:

* Use ChatGPT / Claude / Cursor frequently
* Work on long-running projects
* Ask AI many questions in one work session
* Get distracted while waiting for AI to respond
* Receive long AI outputs that are difficult to absorb
* Come back later and forget where they left off
* Use AI as part of thinking, planning, coding, studying, writing, or interview preparation

## MVP User Profile

The first user group should be:

AI-heavy students, developers, and job seekers who frequently use ChatGPT Web and Claude Web for long-running projects.

This group is narrow enough for MVP validation and broad enough to represent the core pain.

---

# 3. Core Pain Points

## Pain Point 1: AI Waiting Distraction

User asks AI a question.

AI starts generating.

User waits.

During the wait, user may open:

* Phone
* Discord
* Reddit
* YouTube
* Twitter / X
* WeChat
* Other browser tabs

AI finishes, but the user has already lost the original thinking thread.

FlowGuard should reduce the cost of returning to the previous thinking state.

---

## Pain Point 2: Long-running Project Context Loss

Many important projects are not completed in one sitting.

Examples:

* Preparing for job interviews
* Building a side project
* Writing a research paper
* Planning a trip
* Creating a photo book
* Debugging a complex software issue
* Learning a difficult technical topic

After hours or days, the user may remember the project name but forget:

* What they were thinking
* Why they chose a direction
* What had already been tried
* What decisions were made
* What was blocked
* What the next step should be

FlowGuard should make long-running projects easy to resume.

---

## Pain Point 3: AI Output Overload

AI responses are often too long.

Users may receive:

* Long explanations
* Multiple options
* Repeated context
* Large code blocks
* Overly detailed suggestions

But what users need later is usually much shorter:

* Key decision
* Progress
* Blocker
* Next step
* Relevant context

FlowGuard should compress long AI conversations into concise State Snapshots.

---

# 4. Product Positioning

## FlowGuard Is

* A thinking-state recovery tool
* A project continuity system
* A lightweight memory layer for AI-heavy workflows
* A tool for recovering from distraction and interruption
* A tool for turning AI interactions into resumable project states

## FlowGuard Is Not

FlowGuard is not:

* A generic Todo app
* A Notion replacement
* A calendar scheduler
* A full AI chat history backup tool
* A 24/7 screen recorder
* A global browser monitoring tool
* A team project management platform
* A full knowledge base
* A clone of Motion, Todoist, Notion, Rewind, or Granola

## Competitive Positioning

Notion stores knowledge.

Todoist manages tasks.

Motion schedules work.

Rewind records history.

Granola summarizes meetings.

FlowGuard restores thinking state.

## Differentiation Sentence

FlowGuard is not a place to store everything. It is a tool to restore the exact thinking state needed to continue a project.

---

# 5. Core Model

FlowGuard uses the following conceptual model:

Goal → Project → Focus → State Snapshot → Resume

For MVP, Goal is optional and Project is required.

The practical MVP model is:

Project → Focus → State Snapshot → Resume

---

## 5.1 Goal

### Definition

Goal is the outcome the user wants to achieve.

Goal answers:

What result do I want?

### Examples

* Find an SDE job
* Build FlowGuard
* Make a photo book
* Plan a Japan trip
* Finish a research paper
* Lose weight to 150 lb

### MVP Decision

Goal is optional in MVP.

Reason:

Users usually think in terms of active projects first. Requiring Goal creation would increase friction.

---

## 5.2 Project

### Definition

Project is a long-running workstream that helps achieve a Goal.

Project answers:

What ongoing work am I trying to continue?

### Examples

Goal: Find an SDE job

Projects:

* Google interview prep
* Amazon application
* Resume optimization
* LeetCode practice

Goal: Make a photo book

Projects:

* Photo selection
* RAW editing
* Layout design
* Printing vendor research

Goal: Build FlowGuard

Projects:

* Product model design
* MVP design
* Browser extension capture
* Resume page design
* AI state extraction

### MVP Decision

Project is required.

Every State Snapshot must belong to a Project.

Users manually create Projects.

AI can suggest a Project during capture, but users must confirm or modify the suggestion.

---

## 5.3 Focus

### Definition

Focus is the current thinking thread inside a Project.

Focus answers:

What specific problem am I thinking about right now?

### Examples

Project: FlowGuard
Focus: Designing browser extension capture

Project: Google interview prep
Focus: Preparing a conflict story

Project: Photo book
Focus: Selecting Yosemite photos

Project: LeetCode practice
Focus: Understanding LRU Cache implementation

### MVP Decision

Focus is AI-suggested and user-confirmed.

Reason:

Fully manual Focus entry creates friction.

Fully automatic Focus classification may be wrong.

AI suggestion plus user confirmation is the best MVP balance.

---

## 5.4 State Snapshot

### Definition

State Snapshot is the structured information needed to restore a Focus at a specific point in time.

State Snapshot answers:

What does future-me need in order to continue this thinking thread quickly?

### State Fields

Each Snapshot should include:

1. next_step
2. last_focus
3. why
4. decisions
5. blockers
6. progress
7. context
8. source_platform
9. capture_mode
10. created_at

### Important Ordering

Next Step should be first.

Resume should be short.

The user should not have to read a long report to continue working.

### Snapshot Behavior

Each Capture creates a new State Snapshot.

The Project page shows the latest Snapshot.

Historical Snapshots can be viewed later.

Snapshots create a thinking trail over time.

---

## 5.5 Resume

### Definition

Resume is the action of restoring the user’s thinking state.

Resume answers:

How can the user return to the previous thinking state in 30 seconds?

Resume is the core product action.

Resume is more important than Todo.

Resume should be concise, action-oriented, and focused on the next step.

---

# 6. Core Product Flow

## Flow A: Create Project

1. User opens FlowGuard Web App.
2. User creates a Project.
3. User optionally links Project to a Goal.
4. User adds a short description.
5. Project is now available for Captures.

Example:

Project: FlowGuard
Goal: Build an AI-heavy productivity tool
Description: A tool that helps users save and restore thinking state while working with AI.

---

## Flow B: Manual Capture

1. User is on ChatGPT Web or Claude Web.
2. User clicks FlowGuard Chrome Extension.
3. User selects Capture.
4. Extension captures recent 8 messages by default.
5. User may expand to capture full conversation.
6. Captured content is sent to FlowGuard backend.
7. AI extracts suggested Project, Focus, and State Snapshot.
8. User reviews and confirms.
9. FlowGuard saves Snapshot.
10. Project latest State is updated.

---

## Flow C: Auto Capture for One Conversation

1. User opens a ChatGPT or Claude conversation.
2. User clicks FlowGuard Extension.
3. User selects Auto Capture this conversation.
4. FlowGuard tracks only this selected conversation.
5. FlowGuard does not read other conversations or unrelated pages.
6. When the AI response finishes, FlowGuard prepares a Snapshot suggestion.
7. User reviews and confirms before saving.
8. Each confirmed Capture creates a new Snapshot.

Important principle:

Auto Capture is conversation-scoped, not global monitoring.

---

## Flow D: Resume Project

1. User opens FlowGuard.
2. User sees active Projects.
3. User clicks Resume on one Project.
4. FlowGuard shows the latest Snapshot.
5. User sees Next Step first.
6. User can return to work within 30 seconds.

---

# 7. MVP Scope

## MVP Must Include

### Web App

* User authentication
* Create Project
* Optional Goal
* Project list
* Project detail page
* Snapshot history
* Resume page
* Edit Snapshot
* Delete Snapshot
* Basic settings
* Privacy explanation page

### Chrome Extension

* Support ChatGPT Web
* Support Claude Web
* Manual Capture button
* Auto Capture this conversation toggle
* Default recent 8 messages capture
* Full conversation optional capture
* Project suggestion display
* Focus suggestion display
* Snapshot preview
* Confirm before save
* Clear Auto Capture active indicator
* Ability to open FlowGuard Web App
* Ability to open Resume page after saving

### Backend

* User account management
* Project storage
* Snapshot storage
* Capture ingestion endpoint
* AI state extraction endpoint
* Save Snapshot endpoint
* APIs for web app and extension
* Privacy-safe logging
* Minimal data retention policy

---

## MVP Should Not Include

* Cursor integration
* Gemini integration
* VSCode extension
* Mobile app
* Windows desktop app
* macOS desktop app
* Full Notion-like database
* Calendar scheduling
* 24/7 screen recording
* Automatic global browser monitoring
* Team collaboration
* Complex task management
* Habit tracking

---

# 8. AI Original Text Policy

## Default Behavior

FlowGuard does not save full AI conversations by default.

FlowGuard saves only structured State Snapshots.

## Optional Future Behavior

User may choose to save original AI text as an attachment.

This can be added after MVP.

## MVP Decision

Original AI text should not be saved by default.

If needed for debugging during development, use temporary local-only processing or clearly separate development logs from production data.

---

# 9. Privacy and Trust Principles

Privacy is central to FlowGuard.

The product handles AI conversations that may contain sensitive personal, academic, professional, or technical information.

## Principle 1: Conversation-scoped capture

Auto Capture applies only to the conversation selected by the user.

FlowGuard should never imply or perform global monitoring.

## Principle 2: User-triggered access

Manual Capture happens only when the user clicks the extension.

Auto Capture starts only when the user explicitly enables it for a specific conversation.

## Principle 3: Confirm before save

Generated State must be reviewed before saving.

## Principle 4: Save summaries, not full chats

By default, FlowGuard stores structured State Snapshots, not complete AI conversations.

## Principle 5: Clear permission explanation

The extension should explain why permissions are needed.

Example:

FlowGuard needs access to ChatGPT and Claude pages only to capture the AI conversation you choose to save.

## Principle 6: Easy deletion

Users should be able to delete:

* Project
* Snapshot
* Account data

## Principle 7: Store readiness

The product should be designed from the beginning to satisfy browser extension and app store review expectations.

This means:

* Minimal permissions
* Clear privacy policy
* No hidden data collection
* No unrelated page access
* User-visible capture indicators
* Accurate data disclosure

---

# 10. Store Distribution Considerations

## Chrome Web Store

FlowGuard should be built as a Manifest V3 Chrome Extension.

The extension should request the minimum permissions needed.

Recommended approach:

* Use activeTab for user-triggered capture when possible.
* Use host permissions only for supported AI domains.
* Avoid broad permissions like all_urls.
* Clearly disclose data collection.
* Provide a privacy policy.
* Do not collect unrelated browsing data.
* Do not capture pages outside ChatGPT / Claude.
* Do not automatically save full conversations.
* Do not perform hidden capture.
* Show a visible capture indicator when Auto Capture is active.

MVP host scope should be limited to:

* chatgpt.com
* claude.ai

Exact host patterns should be decided during implementation.

## Apple App Store

If FlowGuard later releases an iOS / macOS app, it must provide accurate privacy details.

The app should clearly disclose:

* What data is collected
* Why it is collected
* Whether it is linked to user identity
* Whether it is used for tracking
* Whether AI processing involves third-party services

FlowGuard should avoid claiming “no data collected” if it stores Project or Snapshot data.

## Microsoft Store / Windows App

If FlowGuard later releases a Windows app, it should include:

* Privacy policy
* Clear data collection explanation
* Account deletion or data deletion mechanism
* No hidden monitoring
* No unrelated screen capture
* User consent for any local activity tracking

## Future Desktop App Direction

A desktop app should not be part of MVP.

Desktop app can be considered after the web app and extension validate the core value.

Potential future desktop features:

* Global quick capture shortcut
* Local encrypted project memory
* AI app integration
* Notification when AI finishes
* Local-first mode

---

# 11. Technical Architecture v0.1

## Components

### Web App

Responsible for:

* Project management
* Snapshot viewing
* Resume page
* User settings
* Privacy settings
* Account management

### Chrome Extension

Responsible for:

* Detecting supported AI pages
* Capturing selected conversation content
* Running manual capture
* Running conversation-scoped auto capture
* Sending captured text to backend
* Showing preview / status

### Backend

Responsible for:

* Authentication
* User data storage
* Project storage
* Snapshot storage
* AI state extraction
* API endpoints for web app and extension

### AI Extraction Service

Responsible for transforming captured conversation into:

* Project suggestion
* Focus suggestion
* Next Step
* Why
* Decisions
* Blockers
* Progress
* Context

---

# 12. Suggested Data Model

## User

Fields:

* id
* email
* name
* created_at
* updated_at

## Goal

Fields:

* id
* user_id
* name
* description
* created_at
* updated_at

## Project

Fields:

* id
* user_id
* goal_id optional
* name
* description
* status
* latest_snapshot_id
* created_at
* updated_at

## Focus

Fields:

* id
* user_id
* project_id
* title
* description
* status
* created_at
* updated_at

## StateSnapshot

Fields:

* id
* user_id
* project_id
* focus_id optional
* source_platform
* source_url optional
* capture_mode
* next_step
* last_focus
* why
* decisions
* blockers
* progress
* context
* created_at
* updated_at

## CaptureSession

Fields:

* id
* user_id
* project_id optional
* source_platform
* source_url
* mode
* status
* created_at
* updated_at

---

# 13. Success Metrics

## Primary MVP Metric

After opening Resume, the user can answer the following within 30 seconds:

1. What was I working on?
2. Why was I doing it?
3. What should I do next?

## Secondary Metrics

* User creates at least 3 Snapshots in one week.
* User resumes the same Project at least twice.
* User confirms AI-generated State with minimal editing.
* User says Resume helped them return to work faster.
* User keeps Auto Capture enabled for at least one conversation.
* User returns to FlowGuard after at least one interruption.

---

# 14. Product Risks

## Risk 1: Manual confirmation creates friction

Mitigation:

Make confirmation lightweight.

Use short editable cards instead of long forms.

## Risk 2: Auto Capture feels like monitoring

Mitigation:

Make Auto Capture conversation-scoped.

Use clear UI indicators.

Do not read other conversations.

## Risk 3: AI extraction is inaccurate

Mitigation:

Require user confirmation.

Allow editing.

Keep fields simple.

## Risk 4: Resume page becomes too long

Mitigation:

Next Step first.

Short text.

Progress and Context can be collapsed.

## Risk 5: Product feels like another Todo app

Mitigation:

Avoid task-heavy UI.

Lead with Resume and Project State.

## Risk 6: Store review issues

Mitigation:

Minimal permissions.

Clear privacy policy.

Accurate disclosures.

No broad page access.

---

# 15. Browser Extension Capture Flow v0.1

## Purpose

The extension allows users to capture AI conversations from ChatGPT Web and Claude Web, generate structured State Snapshots, and save them to FlowGuard Projects.

The goal is to support fast thinking-state recovery without creating a global monitoring tool.

---

## Supported Platforms

MVP supports:

* ChatGPT Web
* Claude Web

Future versions may support:

* Gemini
* Perplexity
* Cursor
* VSCode
* Claude Code
* Web-based docs
* Research tools

---

## Extension Platform

MVP should be a Chrome Extension using Manifest V3.

Later versions may support:

* Microsoft Edge Add-ons
* Safari extension
* Firefox extension

---

## Core Capture Modes

FlowGuard extension supports two capture modes:

1. Manual Capture
2. Auto Capture this conversation

---

## Manual Capture

### Definition

Manual Capture happens when the user clicks the FlowGuard extension button and chooses Capture.

The extension captures the current AI conversation content from the active ChatGPT or Claude page.

### Trigger

User clicks:

Capture

### Default Scope

Capture recent 8 messages by default.

### Optional Scope

User can choose:

Capture full conversation

### User Flow

1. User opens ChatGPT or Claude.
2. User works with AI.
3. User clicks FlowGuard extension.
4. Extension shows current page status.
5. User clicks Capture.
6. Extension captures recent 8 messages.
7. Extension sends captured text to FlowGuard backend.
8. Backend generates State suggestion.
9. User reviews Project, Focus, and State.
10. User confirms or edits.
11. Snapshot is saved.

---

## Auto Capture This Conversation

### Definition

Auto Capture is conversation-scoped.

It applies only to the current AI conversation explicitly selected by the user.

It does not monitor other AI conversations, unrelated tabs, or other websites.

### Trigger

User clicks:

Auto Capture this conversation

### Important Privacy Boundary

FlowGuard only tracks the selected conversation.

FlowGuard does not read:

* Other ChatGPT conversations
* Other Claude conversations
* Other browser tabs
* Other websites
* Private browsing history
* Non-AI pages

### User Flow

1. User opens a specific ChatGPT or Claude conversation.
2. User clicks FlowGuard extension.
3. User clicks Auto Capture this conversation.
4. Extension shows active tracking status.
5. User continues talking with AI.
6. When AI response appears complete, extension prepares capture.
7. Extension captures recent 8 messages by default.
8. Extension generates a Snapshot suggestion.
9. User reviews and confirms before save.
10. Each confirmed save creates a new Snapshot.

### Auto Capture Should Not

* Automatically save without confirmation
* Capture all conversations globally
* Capture all browser tabs
* Capture unrelated websites
* Save full conversations by default
* Hide when it is active

---

# 16. Extension UI States

## State 1: Unsupported Page

When user opens extension on unsupported page:

Message:

FlowGuard works on ChatGPT and Claude conversations.

Buttons:

* Open FlowGuard Web App
* Learn more

No capture should happen.

---

## State 2: Supported AI Page

When user opens extension on ChatGPT or Claude:

Display:

* Detected platform: ChatGPT / Claude
* Conversation status: Ready to capture
* Capture options

Buttons:

* Capture recent messages
* Capture full conversation
* Auto Capture this conversation
* Open FlowGuard

---

## State 3: Manual Capture In Progress

Display:

Capturing recent conversation...

Steps:

* Reading conversation
* Preparing State
* Waiting for AI extraction

Buttons:

* Cancel

---

## State 4: Auto Capture Enabled

Display:

Auto Capture is on for this conversation.

Subtext:

FlowGuard will only capture this selected conversation. Other conversations and tabs will not be read.

Buttons:

* Turn off Auto Capture
* Capture now
* Open FlowGuard

Visual indicator:

A small active badge should show that Auto Capture is enabled.

---

## State 5: AI Response Ready

When Auto Capture detects a completed AI response:

Display:

AI response is ready.

Would you like to save this as a Project Snapshot?

Buttons:

* Generate Snapshot
* Dismiss
* Turn off Auto Capture

The extension should not save automatically.

---

## State 6: Snapshot Preview

After AI extraction:

Display editable fields:

* Project
* Focus
* Next Step
* Why
* Decisions
* Blockers
* Progress
* Context

Buttons:

* Save Snapshot
* Edit
* Regenerate
* Cancel

Important:

Next Step should appear first.

---

## State 7: Snapshot Saved

Display:

Saved to [Project Name].

Buttons:

* Resume Project
* View Project
* Capture again

---

# 17. Capture Scope

## Default Scope

Recent 8 messages.

Reason:

Recent messages usually contain the most relevant current work context.

This reduces privacy exposure and avoids huge prompts.

## Full Conversation Option

User can manually select:

Capture full conversation

Warning text:

Full conversation may include older context and sensitive information. FlowGuard will still save only the structured State by default.

## Future Option

Allow user to select specific messages manually.

This is not required for MVP.

---

# 18. Project Selection Flow

## Default Behavior

User manually creates Projects in FlowGuard Web App.

During Capture, AI can suggest a Project.

User must confirm or change the Project before saving.

## Flow

1. Capture conversation.
2. AI suggests Project.
3. If matching existing Project is found, show it.
4. If no match is found, suggest creating a new Project.
5. User confirms or modifies.
6. Snapshot is saved under selected Project.

## UI Example

Suggested Project:

FlowGuard

Suggested Focus:

Browser Extension Capture Flow

Buttons:

* Confirm
* Change Project
* Create New Project

---

# 19. Focus Suggestion Flow

## Behavior

AI suggests Focus based on captured content.

User confirms or edits.

## UI Example

Suggested Focus:

Designing conversation-scoped Auto Capture

Buttons:

* Confirm
* Edit Focus

## Requirement

Focus should be short and specific.

Good Focus examples:

* Designing Auto Capture
* Preparing Google behavioral story
* Understanding LRU Cache
* Selecting Yosemite photos

Bad Focus examples:

* Working
* AI
* Productivity
* Project
* ChatGPT conversation

---

# 20. State Extraction Requirements

The extension sends captured content to backend.

Backend returns structured State.

## Required Output Fields

* project_suggestion
* focus_suggestion
* next_step
* why
* decisions
* blockers
* progress
* context
* confidence
* source_platform
* capture_mode

## Output Style

State should be:

* Short
* Action-oriented
* Easy to edit
* Easy to resume
* Not a long summary

## Example Output

Project:

FlowGuard

Focus:

Browser Extension Capture Flow

Next Step:

Write the extension permission and capture flow spec.

Why:

Design a safe way to capture AI conversations without global monitoring.

Decisions:

* Support ChatGPT Web and Claude Web first.
* Auto Capture applies only to selected conversation.
* Each Capture creates a Snapshot.
* Do not save full AI text by default.

Blockers:

* Need to define permissions and store review constraints.
* Need robust DOM extraction for ChatGPT and Claude.

Progress:

Capture modes and privacy boundaries have been defined.

Context:

Conversation about FlowGuard MVP design and extension capture.

---

# 21. Auto Capture Detection Logic

## MVP Detection Goal

Detect when AI appears to have finished responding.

## Possible Signals

For ChatGPT / Claude web pages, implementation may detect:

* Message streaming stopped
* Stop generating button disappeared
* Send button re-enabled
* New assistant message stabilized
* DOM mutation stopped for a short period

## Recommended MVP Approach

Use a simple debounce-based DOM observer.

Example logic:

1. Observe message container changes.
2. When new assistant content appears, mark response as streaming.
3. If content has not changed for 2–3 seconds and the UI no longer shows generating state, mark response complete.
4. Show prompt: Generate Snapshot?

## Requirement

Detection should be conservative.

False negative is better than false positive.

If unsure, user can always click Capture manually.

---

# 22. Permission Strategy

## Core Principle

Request minimum necessary permissions.

## Recommended MVP Permissions

Use activeTab where possible for user-triggered capture.

Use host permissions only for specific supported AI domains if needed.

Avoid broad permissions.

Avoid all_urls.

Avoid background reading of arbitrary pages.

## Likely Host Scope

MVP should limit to:

* chatgpt.com
* claude.ai

Exact host patterns should be defined during implementation.

## Permission Explanation

The extension should explain:

FlowGuard needs access to ChatGPT and Claude pages only to capture AI conversations you choose to save.

---

# 23. Store Readiness Requirements

## Chrome Web Store Readiness

The extension should:

* Use Manifest V3
* Request minimal permissions
* Provide a privacy policy
* Explain data collection clearly
* Avoid collecting unrelated browsing history
* Avoid hidden capture
* Avoid remote code execution
* Avoid broad host access
* Provide visible capture indicators
* Allow users to disable Auto Capture
* Allow users to delete saved data

## Privacy Policy Must Explain

* What data is captured
* When capture happens
* What data is saved
* Whether full AI conversation is stored
* Whether data is sent to AI providers
* How users can delete data
* Which platforms are supported
* Whether data is used for training

## Recommended Privacy Claim

FlowGuard only captures AI conversations you choose to capture. Auto Capture applies only to the selected conversation. By default, FlowGuard saves structured project state, not full AI conversation text.

---

# 24. Backend API Requirements

## Endpoint: Create Capture

POST /api/captures

Input:

* source_platform
* source_url
* capture_mode
* message_count
* captured_text
* user_id

Output:

* capture_id
* extraction_status

---

## Endpoint: Extract State

POST /api/captures/{capture_id}/extract

Input:

* capture_id

Output:

* project_suggestion
* focus_suggestion
* next_step
* why
* decisions
* blockers
* progress
* context
* confidence

---

## Endpoint: Save Snapshot

POST /api/snapshots

Input:

* project_id
* focus_id optional
* extracted_state
* source_platform
* capture_mode

Output:

* snapshot_id
* project_id
* resume_url

---

## Endpoint: Auto Capture Session

POST /api/auto-capture-sessions

Input:

* source_platform
* source_url
* user_id
* project_id optional

Output:

* session_id
* status

---

# 25. Extension Data Handling

## Default

Do not store captured conversation permanently in extension local storage.

Use temporary in-memory capture where possible.

If temporary storage is needed, clear after extraction or cancellation.

## Saved Data

Saved data should be structured State Snapshot only.

## Not Saved by Default

* Full conversation
* Unrelated page content
* Browsing history
* Other tabs
* Other AI conversations

---

# 26. Error Handling

## Unsupported Page

FlowGuard only supports ChatGPT and Claude in MVP.

## Capture Failed

Show:

Could not capture this conversation. Try again or use manual paste in the web app.

## Extraction Failed

Show:

Could not generate State. You can retry or edit manually.

## Project Match Failed

Show:

No matching Project found. Choose an existing Project or create a new one.

## Network Failed

Show:

Unable to connect to FlowGuard. Please check your connection.

## Auto Capture Detection Failed

Fallback:

User can click Capture manually.

---

# 27. Extension MVP Acceptance Criteria

The extension MVP is successful if:

1. User can capture a ChatGPT conversation.
2. User can capture a Claude conversation.
3. User can enable Auto Capture for one conversation.
4. Auto Capture does not read other conversations.
5. Capture defaults to recent 8 messages.
6. User can choose full conversation capture.
7. AI generates editable State.
8. User confirms before saving.
9. Snapshot is saved to selected Project.
10. User can open Resume from extension.

---

# 28. Resume Page Spec v0.1

## Purpose

Resume is the core product action of FlowGuard.

The Resume page helps users recover their project thinking state within 30 seconds.

The page should not feel like a long report.

It should feel like a short recovery card that tells the user:

1. What should I do next?
2. What was I working on?
3. Why did this matter?
4. What did I already decide?
5. What was blocked?

The most important principle:

Next Step first. Keep it short.

---

# 29. Resume Design Goal

The Resume page should help users quickly return to the right mental state after:

* AI waiting distraction
* Phone distraction
* Browser tab switching
* Multi-day project interruption
* Long AI conversation overload
* Switching between ChatGPT, Claude, Cursor, docs, and notes

The user should be able to open Resume and immediately know what to do.

---

# 30. Resume Core User Story

As an AI-heavy user, I want to reopen a Project and immediately see the next action, recent decisions, and blockers, so that I can continue working without rereading long AI conversations.

---

# 31. Resume Primary Success Metric

The user can answer these three questions within 30 seconds:

1. What was I working on?
2. Why was I doing it?
3. What should I do next?

---

# 32. Resume Page Hierarchy

The Resume page should prioritize information in this order:

1. Next Step
2. Last Focus
3. Why
4. Decisions
5. Blockers
6. Progress
7. Context
8. Snapshot history

---

# 33. Resume Page Layout v0.1

## Header

Content:

* Project name
* Optional Goal
* Last updated time
* Source platform
* Resume status

Example:

FlowGuard
Goal: Build an AI-heavy productivity tool
Last updated: 12 minutes ago
Source: Claude Web
Snapshot: Auto Capture

---

## Main Resume Card

This is the most important section.

It should be short and visible without scrolling.

### Section 1: Next Step

Label:

Next Step

Content:

One concrete action.

Example:

Write the Browser Extension Capture Flow v0.1 and define required permissions.

Rules:

* One action only
* Should start with a verb
* Should be specific
* Should be doable now
* Should not be a vague reminder

Good examples:

* Write the Resume Page Spec v0.1.
* Review line 128-175 in PaymentService.java.
* Draft the conflict story using the CARIAD example.
* Select 20 Yosemite photos for the photo book.

Bad examples:

* Continue working.
* Think about it.
* Improve project.
* Do more research.

---

### Section 2: Last Focus

Label:

Last Focus

Content:

The specific thinking thread.

Example:

Designing conversation-scoped Auto Capture for ChatGPT and Claude.

Rules:

* Short
* Specific
* Not generic
* Describes the active thinking problem

---

### Section 3: Why

Label:

Why this mattered

Content:

One or two sentences.

Example:

You were designing a safe way to capture AI conversations without making FlowGuard feel like a monitoring tool.

Rules:

* Explain motivation
* Avoid long background
* Help user remember why they cared

---

### Section 4: Decisions

Label:

Recent Decisions

Content:

3-5 bullet points maximum.

Example:

* Auto Capture applies only to the selected conversation.
* Each Capture creates a new Snapshot.
* Project is required; Goal is optional.
* Full AI text is not saved by default.
* Resume should show Next Step first.

Rules:

* Keep bullets short
* Avoid repeating all history
* Focus on decisions that affect future work

---

### Section 5: Blockers

Label:

Current Blockers

Content:

1-3 blockers.

Example:

* Need to define exact Chrome permissions.
* Need a reliable way to detect when AI response is complete.
* Need to decide how much Snapshot editing users should do.

Rules:

* Only include unresolved problems
* Do not include already solved issues
* Keep wording actionable

---

## Secondary Sections

These can be below the fold or collapsed.

---

### Section 6: Progress

Label:

Progress

Content:

Brief summary of what has been completed.

Example:

The product model has been defined as Project → Focus → State → Resume. The MVP target users, supported AI platforms, capture modes, Snapshot behavior, and privacy boundaries have been decided.

Rules:

* Should be shorter than Decisions
* Do not turn into a long report
* Can be collapsed by default

---

### Section 7: Context

Label:

Context

Content:

Related source information.

Example:

* Source: Claude Web
* Capture mode: Auto Capture
* Captured scope: recent 8 messages
* Related Project: FlowGuard
* Related Focus: Browser Extension Capture

Rules:

* Context should help trace where the Snapshot came from
* Do not show full AI conversation by default
* If original text is saved in the future, show it as optional attachment

---

### Section 8: Snapshot History

Label:

Thinking Trail

Content:

Previous Snapshots for this Project.

Example:

Today 3:20 PM
Capture mode decision

Today 2:40 PM
State model decision

Yesterday 10:12 PM
Product positioning discussion

Rules:

* Show latest first
* Only show title, time, and source
* Do not overload main Resume page
* User can click to expand

---

# 34. Resume Main Actions

The Resume page should provide these actions:

## Primary Action

Continue

Purpose:

Return user to active work.

Possible behavior:

* Opens source AI conversation if URL available
* Opens Project page
* Copies Next Step to clipboard
* Opens Focus Session page

MVP behavior:

Continue opens the Project Focus Session page.

---

## Secondary Actions

### Capture Again

Starts a new Capture for this Project.

### Edit Snapshot

Allows user to edit the current Snapshot.

### View History

Shows older Snapshots.

### Copy Resume Summary

Copies the Resume card as Markdown.

### Delete Snapshot

Deletes the current Snapshot.

---

# 35. Resume Page Example

## Example: FlowGuard

Project:

FlowGuard

Last updated:

Today, 4:18 PM

Source:

ChatGPT Web

Capture mode:

Auto Capture

---

## Next Step

Write the Browser Extension Capture Flow v0.1 and define the permission strategy.

---

## Last Focus

Designing conversation-scoped Auto Capture for ChatGPT and Claude.

---

## Why this mattered

You were trying to design a safe way to capture AI conversations without making FlowGuard feel like a monitoring or surveillance tool.

---

## Recent Decisions

* MVP supports ChatGPT Web and Claude Web.
* Auto Capture applies only to the selected conversation.
* Capture defaults to recent 8 messages.
* Each Capture creates a new Snapshot.
* Full AI text is not saved by default.

---

## Current Blockers

* Need to define exact Chrome extension permissions.
* Need to design AI response completion detection.
* Need to prepare for Chrome Web Store privacy review.

---

## Progress

The core model and MVP boundaries are now mostly defined. FlowGuard is positioned as a thinking-state recovery tool, not a Todo app or chat history backup tool.

---

## Context

Source platform: ChatGPT Web
Capture scope: recent 8 messages
Project: FlowGuard
Focus: Browser Extension Capture Flow

---

# 36. Resume Visual Design Principles

## Principle 1: Card-first

Resume should look like a short card, not a document.

## Principle 2: Next Step first

The top of the page should immediately answer:

What should I do now?

## Principle 3: Short by default

The user should not read more than 30 seconds.

## Principle 4: Expandable detail

Progress, Context, and History can be expandable.

## Principle 5: Low cognitive load

Avoid dense paragraphs.

Use short labels and short bullets.

## Principle 6: Trust indicators

Show where the Snapshot came from.

Example:

Generated from Claude Web, recent 8 messages, confirmed by user.

---

# 37. Empty State

When a Project has no Snapshot:

Display:

No Snapshot yet.

Capture an AI conversation to create the first resumable state for this Project.

Buttons:

* Capture from AI
* Add manually

---

# 38. Stale Project State

If a Project has not been updated for several days:

Display:

This Project has been inactive for 5 days.

Resume from last Snapshot?

Button:

Resume

Optional:

Generate a shorter recovery summary.

---

# 39. Snapshot Quality Rules

A good Snapshot should be:

* Short
* Specific
* Actionable
* Easy to edit
* Easy to resume

A bad Snapshot is:

* Too long
* Too generic
* Only summarizes history
* Does not include Next Step
* Does not explain why the work matters
* Contains full AI output instead of compressed State

---

# 40. AI Prompt Requirements for Resume Generation

The AI should be instructed to:

1. Prioritize the next action.
2. Keep the output concise.
3. Extract decisions, not all details.
4. Identify blockers only if unresolved.
5. Avoid long summaries.
6. Do not include sensitive original text unless necessary.
7. Do not invent project facts.
8. Use user-provided content as source.
9. Prefer uncertainty over hallucination.
10. Make the Resume useful for returning to work.

---

# 41. Resume Page Acceptance Criteria

Resume Page v0.1 is successful if:

1. User sees Next Step without scrolling.
2. User can understand Last Focus quickly.
3. Decisions are limited to 3-5 bullets.
4. Blockers are limited to 1-3 bullets.
5. Progress is short or collapsed.
6. Full AI text is not shown by default.
7. User can edit the Snapshot.
8. User can view previous Snapshots.
9. User can continue work from the page.
10. User can recover thinking state within 30 seconds.

---

# 42. Recommended MVP Build Plan

## Phase 1: Prototype without full integrations

Goal:

Validate whether State and Resume are useful.

Features:

* Create Project
* Paste or capture AI conversation
* Generate State
* Edit State
* Save Snapshot
* Resume Project

---

## Phase 2: Chrome Extension

Goal:

Reduce manual paste friction.

Features:

* Capture selected ChatGPT / Claude conversation
* Send to FlowGuard
* User confirms Project / Focus
* Generate State

---

## Phase 3: Multi-AI Memory Layer

Goal:

Allow multiple AI platforms to contribute to the same Project State.

Features:

* ChatGPT source
* Claude source
* Cursor source
* Gemini source
* Unified Project Snapshot

---

## Phase 4: Attention Recovery

Goal:

Help users recover from AI waiting distraction.

Features:

* Detect AI waiting state
* Show current Focus
* Notify when AI completes
* Show Resume card
* Track context switching cost

---

# 43. Important Implementation Constraints

Claude Code should follow these constraints:

1. Do not turn FlowGuard into a Todo app.
2. Do not build a Notion clone.
3. Do not build global browsing surveillance.
4. Do not save full AI conversations by default.
5. Do not use broad browser permissions unless absolutely necessary.
6. Do not build mobile or desktop apps in MVP.
7. Do not build Cursor, Gemini, or VSCode integration in MVP.
8. Do not build team collaboration in MVP.
9. Do not build calendar scheduling in MVP.
10. Do not overcomplicate the first version.
11. Always keep Resume as the core product action.
12. Always show Next Step first.
13. Always require user confirmation before saving a Snapshot.
14. Always keep Auto Capture scoped to one selected conversation.
15. Always preserve privacy boundaries clearly in UI and backend.

---

# 44. Suggested Claude Code Task Prompt

After reading this file, Claude Code should first create a technical implementation plan.

Claude Code should not write code immediately.

Suggested prompt:

You are helping me implement FlowGuard.

Read PROJECT_CONTEXT.md first. Treat it as the source of truth. Do not change the product direction.

Create a realistic MVP technical implementation plan.

Do not write code yet.

Please output:

1. Recommended tech stack
2. System architecture
3. Folder structure
4. Database schema
5. Backend API spec
6. Chrome Extension architecture
7. Web App page/component structure
8. AI state extraction prompt design
9. Security and privacy design
10. Chrome Web Store readiness checklist
11. MVP development phases
12. Risks and mitigations

Important implementation preferences:

* Keep the MVP simple.
* Do not add unnecessary features.
* Do not build complex Todo functionality.
* Do not build team collaboration.
* Do not build calendar scheduling.
* Do not build mobile app.
* Do not build desktop app yet.
* Do not build Cursor integration yet.
* Do not build Gemini integration yet.
* Do not save full AI chat history by default.
* Design the system so automatic integrations can be added later.

After you provide the technical implementation plan, wait for my confirmation before writing code.

---

# 45. Key Product Principle

FlowGuard should not try to remember everything.

FlowGuard should remember just enough to help the user continue.

The product should optimize for recovery, not storage.

The product should optimize for next action, not history.

The product should optimize for trust, not surveillance.
