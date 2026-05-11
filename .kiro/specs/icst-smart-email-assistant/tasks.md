# Implementation Plan: ICST Smart Email Assistant

## Overview

Build a client-only React SPA (Vite + Tailwind) with no backend. Implementation proceeds from project scaffolding through core utilities, authentication flow, dashboard layout, AI interaction, response rendering, history, settings, and final integration.

## Tasks

- [x] 1. Scaffold project structure and global state
  - Initialize Vite + React project with Tailwind CSS configured
  - Create `src/context/AppContext.jsx` with `AppContext`, `AppProvider`, and `useAppContext` hook using `useReducer`
  - Define the `AppState` shape: `user`, `theme`, `notificationsEnabled`, `history`, `assistantStatus`
  - Implement reducer actions: `SET_USER`, `LOGOUT`, `SET_THEME`, `SET_NOTIFICATIONS`, `SET_ASSISTANT_STATUS`, `ADD_HISTORY`, `DELETE_HISTORY`
  - Wrap `<App />` in `<AppProvider>` in `main.jsx`
  - _Requirements: 2.2, 2.5, 8.1, 9.2, 9.3_

- [x] 2. Implement localStorage utilities
  - [x] 2.1 Create `src/utils/storage.js` with `getItem`, `setItem`, `removeItem` wrapping all `localStorage` calls in try/catch
    - Handle `QuotaExceededError` and private browsing restrictions gracefully
    - _Requirements: 2.2, 8.6, 9.3_

  - [ ]* 2.2 Write unit tests for `utils/storage.js`
    - Test read/write/clear operations and `QuotaExceededError` handling
    - _Requirements: 2.2, 8.6_

- [x] 3. Implement response parsing utility
  - [x] 3.1 Create `src/utils/parseResponse.js` implementing the discriminated union parser
    - Return `{ kind: 'email', data }` for `type:"email"` JSON with required fields
    - Return `{ kind: 'summary', data }` for `type:"summary"` JSON with `title` and `points`
    - Return `{ kind: 'keyvalue', data }` for other valid JSON objects
    - Return `{ kind: 'text', data: rawString }` for plain text or invalid JSON (catch block)
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5_

  - [ ]* 3.2 Write property test for response type routing (Property 8)
    - // Feature: icst-smart-email-assistant, Property 8: Response type routing is exhaustive and correct
    - Use `fc.oneof` to generate plain text, email JSON, summary JSON, other JSON, and invalid JSON strings
    - Assert each input maps to exactly one `kind` value
    - **Property 8: Response type routing is exhaustive and correct**
    - **Validates: Requirements 6.1, 6.2, 6.3, 6.4, 6.5**

  - [ ]* 3.3 Write unit tests for `utils/parseResponse.js`
    - Test plain text, valid email JSON, valid summary JSON, unknown JSON, and invalid JSON inputs
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5_

- [x] 4. Implement API service
  - [x] 4.1 Create `src/services/api.js` with `sendMessage(payload)` function
    - POST to `https://smaragent6969.app.n8n.cloud/webhook/chat-ai` with JSON body
    - Normalize network failures, 4xx, and 5xx errors into thrown `Error` instances with descriptive messages
    - Return response body as string on success
    - _Requirements: 5.2, 5.7_

  - [ ]* 4.2 Write property test for API payload structure (Property 6)
    - // Feature: icst-smart-email-assistant, Property 6: API payload always contains required fields for any non-empty message
    - Use `fc.string({ minLength: 1 })` for message and user name
    - Assert POSTed body always contains `message`, `type: "general"`, and `user`
    - **Property 6: API payload always contains required fields for any non-empty message**
    - **Validates: Requirements 5.2**

  - [ ]* 4.3 Write property test for API error handling (Property 7)
    - // Feature: icst-smart-email-assistant, Property 7: API errors always re-enable controls and show an error message
    - Use `fc.constantFrom(400, 401, 403, 404, 500, 502, 503)` for status codes
    - Assert `sendMessage` throws a non-empty error message for each status
    - **Property 7: API errors always re-enable controls and show an error message**
    - **Validates: Requirements 5.7**

- [x] 5. Checkpoint — Ensure all utility and service tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [x] 6. Implement SplashScreen and LoginPage
  - [x] 6.1 Create `src/components/SplashScreen.jsx`
    - Display app name "ICST Smart Email Assistant", tagline, and loading animation
    - Call `onComplete` prop after 2500ms via `setTimeout`
    - _Requirements: 1.1, 1.2, 1.3_

  - [x] 6.2 Create `src/components/LoginPage.jsx`
    - Controlled form with `name` and `email` fields
    - Inline validation: non-empty name, valid email format (regex)
    - On success: write `icst_user` to localStorage via `storage.js`, call `onLogin`
    - _Requirements: 2.1, 2.2, 2.3, 2.4_

  - [x] 6.3 Wire view switching in `src/App.jsx`
    - State-driven view switcher: `splash → login → dashboard`
    - On app load, check `icst_user` in localStorage; if valid, skip to dashboard (Requirement 2.5)
    - Pass `onLogin` and `onLogout` handlers down to child views
    - _Requirements: 2.5, 2.6_

  - [ ]* 6.4 Write property test for valid login persistence (Property 1)
    - // Feature: icst-smart-email-assistant, Property 1: Valid login credentials are always persisted
    - Use `fc.string({ minLength: 1 })` for name and `fc.emailAddress()` for email
    - Assert localStorage contains the submitted values and view transitions to dashboard
    - **Property 1: Valid login credentials are always persisted**
    - **Validates: Requirements 2.2**

  - [ ]* 6.5 Write property test for invalid email rejection (Property 2)
    - // Feature: icst-smart-email-assistant, Property 2: Invalid emails are always rejected
    - Use `fc.string()` filtered to exclude valid email patterns
    - Assert validation error is shown and view does not change
    - **Property 2: Invalid emails are always rejected**
    - **Validates: Requirements 2.4**

  - [ ]* 6.6 Write unit tests for LoginPage
    - Test valid submission, empty name error, invalid email error, and auto-redirect when credentials exist
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5_

  - [ ]* 6.7 Write integration test for SplashScreen → LoginPage transition
    - Use fake timers to assert transition after 2500ms
    - _Requirements: 1.2_

- [x] 7. Implement Dashboard layout components
  - [x] 7.1 Create `src/components/Navbar.jsx`
    - Display app name, subtitle, user avatar initial, and assistant status badge
    - Show "Online / Processing" when `status === 'processing'`, "Online / Ready" when idle
    - _Requirements: 3.1, 3.6, 3.7_

  - [x] 7.2 Create `src/components/Sidebar.jsx`
    - Navigation links: New Request, Email Drafts, Summaries, Announcements, History, Settings
    - Collapse to hidden drawer on mobile (below 768px); toggle via hamburger button
    - Props: `activeView`, `onNavigate`, `isOpen`, `onToggle`
    - _Requirements: 3.2, 3.4, 3.5_

  - [ ]* 7.3 Write property test for sidebar toggle idempotence (Property 3)
    - // Feature: icst-smart-email-assistant, Property 3: Sidebar toggle is idempotent over two operations
    - Use `fc.boolean()` for initial open/closed state
    - Assert toggling twice returns to original state
    - **Property 3: Sidebar toggle is idempotent over two operations**
    - **Validates: Requirements 3.5**

  - [x] 7.4 Create `src/components/Dashboard.jsx`
    - Compose Navbar, Sidebar, and WorkspaceArea
    - Manage `activeView` state (`'home' | 'history' | 'settings'`) and sidebar open state
    - Pass `user` and `onLogout` props
    - _Requirements: 3.1, 3.2, 3.3, 3.4_

- [x] 8. Implement workspace welcome state and quick actions
  - [x] 8.1 Create `src/components/QuickActions.jsx`
    - Four buttons: Draft Email, Summarize, Rewrite, Announcement
    - Each calls `onSelect(prompt)` with a distinct, non-empty predefined prompt string
    - _Requirements: 4.2, 4.3_

  - [ ]* 8.2 Write property test for quick action prompts (Property 5)
    - // Feature: icst-smart-email-assistant, Property 5: Quick actions always produce non-empty, action-relevant prompts
    - Use `fc.constantFrom('email', 'summarize', 'rewrite', 'announcement')` for action types
    - Assert each action produces a non-empty string distinct from the others
    - **Property 5: Quick actions always produce non-empty, action-relevant prompts**
    - **Validates: Requirements 4.3**

  - [x] 8.3 Create welcome card section inside `WorkspaceArea`
    - Display user's name and capability description when no active response exists
    - Render `<QuickActions>` in welcome state
    - _Requirements: 4.1, 4.2_

  - [ ]* 8.4 Write property test for welcome card user name display (Property 4)
    - // Feature: icst-smart-email-assistant, Property 4: Welcome card always displays the correct user name
    - Use `fc.string({ minLength: 1 })` for user name
    - Assert welcome card renders the exact name from context
    - **Property 4: Welcome card always displays the correct user name**
    - **Validates: Requirements 4.1**

- [x] 9. Implement PromptInput and request submission
  - [x] 9.1 Create `src/components/PromptInput.jsx`
    - Multiline `<textarea>` with placeholder "Describe what you need help with..."
    - Send button; show inline error if submitted empty
    - Handle `Ctrl+Enter` / `Cmd+Enter` keyboard shortcut to submit
    - Disable textarea and button while `disabled` prop is true
    - _Requirements: 5.1, 5.3, 5.4, 5.6_

  - [x] 9.2 Wire request submission in `WorkspaceArea`
    - On submit: set `assistantStatus` to `'processing'`, call `api.sendMessage`, parse response with `parseResponse`, update state
    - Re-enable controls in `finally` block; show `ErrorBanner` on catch
    - Append `HistoryEntry` to context on success
    - _Requirements: 5.2, 5.4, 5.5, 5.7, 8.1_

  - [ ]* 9.3 Write unit tests for PromptInput
    - Test empty submit error, keyboard shortcut (Ctrl+Enter), and disabled state during processing
    - _Requirements: 5.1, 5.3, 5.4, 5.6_

- [x] 10. Implement response card components and ResponseRenderer
  - [x] 10.1 Create `src/components/AssistantResponseCard.jsx`
    - Render plain text content with `white-space: pre-wrap`
    - _Requirements: 6.1_

  - [x] 10.2 Create `src/components/EmailPreviewCard.jsx`
    - Render subject, greeting, body, closing fields
    - Action buttons: Copy, Clear, Save Draft, Regenerate
    - Copy writes full formatted email to clipboard and shows brief confirmation
    - _Requirements: 6.2, 7.1, 7.2, 7.3, 7.4, 7.5_

  - [x] 10.3 Create `src/components/SummaryCard.jsx`
    - Render title and `points` array as bullet list
    - _Requirements: 6.3_

  - [x] 10.4 Create `src/components/MessageCard.jsx`
    - Render short announcement/message text
    - _Requirements: 6.4_

  - [x] 10.5 Create `src/components/ResponseRenderer.jsx`
    - Accept `ParsedResponse | null`; delegate to correct card based on `kind`
    - Pass `onClear`, `onSave`, `onRegenerate` to `EmailPreviewCard`
    - Show `LoadingIndicator` when `assistantStatus === 'processing'`
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5, 5.5_

  - [ ]* 10.6 Write unit tests for ResponseRenderer
    - Test correct card selection for each response type (email, summary, keyvalue, text, null)
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5_

  - [ ]* 10.7 Write unit tests for EmailPreviewCard
    - Test all four action buttons are present and trigger correct callbacks
    - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.5_

- [x] 11. Implement History feature
  - [x] 11.1 Create `src/components/HistoryPanel.jsx`
    - List `HistoryEntry[]` sorted by `timestamp` descending
    - Each entry shows prompt preview, response type, and timestamp
    - Delete icon per entry calls `onDelete(id)`
    - Empty state message when no entries exist
    - _Requirements: 8.2, 8.3, 8.5_

  - [x] 11.2 Wire history persistence in AppContext reducer
    - `ADD_HISTORY` appends entry and writes updated array to `icst_history` in localStorage
    - `DELETE_HISTORY` removes entry by `id` and updates localStorage
    - On app init, load `icst_history` from localStorage into state
    - _Requirements: 8.1, 8.4, 8.6_

  - [ ]* 11.3 Write property test for history sort order (Property 10)
    - // Feature: icst-smart-email-assistant, Property 10: History entries are always stored and sorted correctly
    - Use `fc.array(fc.record({ id: fc.uuid(), timestamp: fc.integer() }), { minLength: 1 })`
    - Assert displayed entries are in strictly descending timestamp order
    - **Property 10: History entries are always stored and sorted correctly**
    - **Validates: Requirements 8.1, 8.2**

  - [ ]* 11.4 Write property test for history deletion (Property 11)
    - // Feature: icst-smart-email-assistant, Property 11: History deletion always removes exactly the targeted entry
    - Use `fc.array(historyEntryArb, { minLength: 1 })` with random index selection
    - Assert result contains all original entries except the deleted one, unchanged
    - **Property 11: History deletion always removes exactly the targeted entry**
    - **Validates: Requirements 8.4**

  - [ ]* 11.5 Write property test for Save Draft history entry (Property 9)
    - // Feature: icst-smart-email-assistant, Property 9: Email Save Draft always creates a correctly-typed History entry
    - Use `fc.record({ subject: fc.string(), greeting: fc.string(), body: fc.string({ minLength: 1 }), closing: fc.string() })`
    - Assert appended entry has `responseType === "Email Draft"` and `preview` from email body
    - **Property 9: Email Save Draft always creates a correctly-typed History entry**
    - **Validates: Requirements 7.4**

  - [ ]* 11.6 Write unit tests for HistoryPanel
    - Test empty state message, entry list rendering, and delete action
    - _Requirements: 8.2, 8.3, 8.4, 8.5_

- [x] 12. Checkpoint — Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [x] 13. Implement Settings panel and theme system
  - [x] 13.1 Create `src/components/SettingsPanel.jsx`
    - Display user name and email from context
    - Theme toggle (light/dark) that dispatches `SET_THEME` and writes `icst_theme` to localStorage
    - Notifications toggle that dispatches `SET_NOTIFICATIONS` and writes `icst_notifications` to localStorage
    - Logout button that dispatches `LOGOUT`, clears all `icst_*` localStorage keys, and navigates to login
    - _Requirements: 9.1, 9.2, 9.3, 9.4, 9.5_

  - [x] 13.2 Apply theme CSS class to document root
    - In `AppContext` or `App.jsx`, apply `class="dark"` / `class="light"` to `document.documentElement` whenever `theme` changes
    - Configure Tailwind `darkMode: 'class'` in `tailwind.config.js`
    - _Requirements: 9.3_

  - [ ]* 13.3 Write property test for theme toggle persistence (Property 13)
    - // Feature: icst-smart-email-assistant, Property 13: Theme toggle always persists and applies immediately
    - Use `fc.constantFrom('light', 'dark')` for initial theme
    - Assert toggling updates `icst_theme` in localStorage to the opposite value and applies the CSS class
    - **Property 13: Theme toggle always persists and applies immediately**
    - **Validates: Requirements 9.3**

  - [ ]* 13.4 Write property test for Settings profile display (Property 12)
    - // Feature: icst-smart-email-assistant, Property 12: Settings panel always reflects the current user's profile
    - Use `fc.record({ name: fc.string({ minLength: 1 }), email: fc.emailAddress() })`
    - Assert Settings panel renders the exact name and email from context
    - **Property 12: Settings panel always reflects the current user's profile**
    - **Validates: Requirements 9.1**

  - [ ]* 13.5 Write unit tests for SettingsPanel
    - Test profile display, theme toggle, notifications toggle, and logout clears localStorage
    - _Requirements: 9.1, 9.2, 9.3, 9.4, 9.5_

- [x] 14. Implement shared UI primitives
  - [x] 14.1 Create `src/components/LoadingIndicator.jsx`
    - Animated spinner/pulse, stateless
    - _Requirements: 5.5_

  - [x] 14.2 Create `src/components/ErrorBanner.jsx`
    - Dismissible error strip with `message` and `onDismiss` props
    - _Requirements: 5.7_

- [x] 15. Apply responsive design and visual polish
  - [x] 15.1 Apply Tailwind responsive classes across all layout components
    - Sidebar hidden drawer on `< md` breakpoint (768px)
    - Ensure usability at 320px, 768px, and 1280px viewports
    - _Requirements: 3.4, 10.1_

  - [x] 15.2 Apply navy/dark-blue color palette, rounded cards, and drop shadows via Tailwind
    - Consistent typographic scale with base font size ≥ 16px
    - Smooth CSS transitions ≤ 200ms for hover, focus, and panel open/close
    - _Requirements: 10.2, 10.3, 10.4, 10.5_

- [x] 16. Integration wiring and smoke tests
  - [x] 16.1 Wire all views into `Dashboard.jsx` — route `activeView` to WorkspaceArea, HistoryPanel, or SettingsPanel
    - Ensure Sidebar navigation updates `activeView` correctly
    - Ensure clicking a History entry loads the full response into WorkspaceArea
    - _Requirements: 3.2, 3.3, 8.3_

  - [ ]* 16.2 Write integration smoke tests
    - App loads and renders SplashScreen without crashing
    - Full login → dashboard flow with mocked localStorage
    - Responsive layout renders at 320px, 768px, 1280px viewports
    - _Requirements: 1.1, 2.2, 10.1_

- [x] 17. Final checkpoint — Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for a faster MVP
- Each task references specific requirements for traceability
- Property tests use fast-check with a minimum of 100 iterations per property
- All localStorage access goes through `utils/storage.js` — never call `localStorage` directly in components
- The `sendMessage` API function is the only place `fetch` is called — mock it in all tests
