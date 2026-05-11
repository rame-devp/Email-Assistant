# Design Document: ICST Smart Email Assistant

## Overview

ICST Smart Email Assistant is a single-page React application that provides AI-powered academic and professional communication assistance. Users interact with a conversational interface to draft emails, summarize content, rewrite messages, and compose announcements. The app communicates with an external webhook API and persists all user data locally via localStorage.

The architecture is a client-only React SPA (Vite) with no backend. All state is managed in-memory during a session and persisted to localStorage. The webhook API at `https://smaragent6969.app.n8n.cloud/webhook/chat-ai` is the sole external dependency.

---

## Architecture

```mermaid
graph TD
    A[Browser] --> B[React SPA - Vite]
    B --> C[Router / View Layer]
    C --> D[SplashScreen]
    C --> E[LoginPage]
    C --> F[Dashboard]
    C --> G[SettingsPanel]
    F --> H[Navbar]
    F --> I[Sidebar]
    F --> J[WorkspaceArea]
    J --> K[PromptInput]
    J --> L[QuickActions]
    J --> M[ResponseRenderer]
    M --> N[AssistantResponseCard]
    M --> O[EmailPreviewCard]
    M --> P[SummaryCard]
    M --> Q[MessageCard]
    J --> R[HistoryPanel]
    B --> S[AppContext - Global State]
    S --> T[localStorage]
    B --> U[Webhook API]
```

**Key architectural decisions:**

- **No routing library required** — the app has a small, linear navigation flow (Splash → Login → Dashboard). A simple state-driven view switcher in `App.jsx` is sufficient and avoids the overhead of React Router for this use case.
- **Context + useReducer for global state** — user credentials, theme, history, and assistant status are shared across many components. A single `AppContext` with a reducer keeps state predictable and avoids prop drilling.
- **Webhook API abstraction** — all API calls are isolated in a `services/api.js` module so components never call `fetch` directly. This makes mocking straightforward for tests.
- **Response parsing isolated** — a `utils/parseResponse.js` module handles all JSON detection and type discrimination, keeping rendering components free of parsing logic.

---

## Components and Interfaces

### View Components

**SplashScreen**
- Renders app name, tagline, and loading animation
- Calls `onComplete` callback after 2500ms via `setTimeout`
- Props: `onComplete: () => void`

**LoginPage**
- Controlled form with `name` and `email` fields
- Client-side validation before submission
- On success: writes to localStorage, calls `onLogin`
- Props: `onLogin: (user: User) => void`

**Dashboard**
- Composes Navbar, Sidebar, and WorkspaceArea
- Manages `activeView` state (`'home' | 'history' | 'settings'`)
- Props: `user: User, onLogout: () => void`

**SettingsPanel**
- Displays user profile, theme toggle, notifications toggle, logout button
- Reads/writes theme and notifications preferences via context

### Layout Components

**Navbar**
- Displays app name, subtitle, user avatar initial, assistant status badge
- Props: `user: User, status: 'ready' | 'processing'`

**Sidebar**
- Navigation links list; collapses to drawer on mobile
- Props: `activeView: string, onNavigate: (view: string) => void, isOpen: boolean, onToggle: () => void`

### Interaction Components

**PromptInput**
- Multiline `<textarea>` with send button
- Handles `Ctrl+Enter` / `Cmd+Enter` keyboard shortcut
- Props: `onSubmit: (text: string) => void, disabled: boolean, value: string, onChange: (val: string) => void`

**QuickActions**
- Four buttons: Draft Email, Summarize, Rewrite, Announcement
- Each injects a predefined prompt string into the input
- Props: `onSelect: (prompt: string) => void`

### Response Card Components

**AssistantResponseCard**
- Renders plain text with `white-space: pre-wrap`
- Props: `content: string`

**EmailPreviewCard**
- Renders structured email fields: subject, greeting, body, closing
- Action buttons: Copy, Clear, Save Draft, Regenerate
- Props: `email: EmailResponse, onCopy: () => void, onClear: () => void, onSave: () => void, onRegenerate: () => void`

**SummaryCard**
- Renders title and bullet list from `points` array
- Props: `summary: SummaryResponse`

**MessageCard**
- Renders short announcement/message text
- Props: `content: string`

**ResponseRenderer**
- Accepts raw API response, delegates to the correct card component
- Props: `response: ParsedResponse | null, onClear: () => void, onSave: () => void, onRegenerate: () => void`

### Utility Components

**LoadingIndicator**
- Animated spinner/pulse shown during API requests
- Props: none (stateless)

**ErrorBanner**
- Dismissible error message strip
- Props: `message: string, onDismiss: () => void`

**HistoryPanel**
- Lists history entries sorted by timestamp descending
- Props: `entries: HistoryEntry[], onSelect: (entry: HistoryEntry) => void, onDelete: (id: string) => void`

---

## Data Models

```typescript
// Stored in localStorage under key "icst_user"
interface User {
  name: string;
  email: string;
}

// Stored in localStorage under key "icst_theme"
type Theme = 'light' | 'dark';

// Stored in localStorage under key "icst_notifications"
type NotificationsEnabled = boolean;

// API request payload
interface ApiRequest {
  message: string;
  type: 'general';
  user: string; // User.name
}

// Discriminated union for parsed API responses
type ParsedResponse =
  | { kind: 'email'; data: EmailResponse }
  | { kind: 'summary'; data: SummaryResponse }
  | { kind: 'keyvalue'; data: Record<string, unknown> }
  | { kind: 'text'; data: string };

interface EmailResponse {
  type: 'email';
  subject: string;
  greeting: string;
  body: string;
  closing: string;
}

interface SummaryResponse {
  type: 'summary';
  title: string;
  points: string[];
}

// Stored in localStorage under key "icst_history" as JSON array
interface HistoryEntry {
  id: string;           // crypto.randomUUID()
  prompt: string;
  responseType: 'email' | 'summary' | 'text' | 'keyvalue' | 'Email Draft';
  timestamp: number;    // Date.now()
  preview: string;      // first 120 chars of response text
  fullResponse: ParsedResponse;
}

// AppContext state shape
interface AppState {
  user: User | null;
  theme: Theme;
  notificationsEnabled: boolean;
  history: HistoryEntry[];
  assistantStatus: 'ready' | 'processing';
}
```

### localStorage Key Map

| Key | Type | Description |
|-----|------|-------------|
| `icst_user` | `User` (JSON) | Authenticated user credentials |
| `icst_theme` | `"light" \| "dark"` | Theme preference |
| `icst_notifications` | `"true" \| "false"` | Notifications preference |
| `icst_history` | `HistoryEntry[]` (JSON) | All history entries |

---

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Valid login credentials are always persisted

*For any* non-empty name string and valid email string, submitting the login form should result in localStorage containing exactly those values and the app navigating to the Dashboard.

**Validates: Requirements 2.2**

---

### Property 2: Invalid emails are always rejected

*For any* string that does not conform to a valid email format (e.g., missing `@`, missing domain, empty string), submitting the login form should display a validation error and not navigate away from the login page.

**Validates: Requirements 2.4**

---

### Property 3: Sidebar toggle is idempotent over two operations

*For any* initial sidebar open/closed state, toggling the sidebar twice should return it to its original state.

**Validates: Requirements 3.5**

---

### Property 4: Welcome card always displays the correct user name

*For any* authenticated user with any name, the welcome card in the Dashboard should display that exact name.

**Validates: Requirements 4.1**

---

### Property 5: Quick actions always produce non-empty, action-relevant prompts

*For any* Quick_Action type (Draft Email, Summarize, Rewrite, Announcement), clicking the button should populate the textarea with a non-empty string that is distinct per action type.

**Validates: Requirements 4.3**

---

### Property 6: API payload always contains required fields for any non-empty message

*For any* non-empty message string and any authenticated user, submitting the form should POST a JSON body containing `message` equal to the input, `type` equal to `"general"`, and `user` equal to the user's name.

**Validates: Requirements 5.2**

---

### Property 7: API errors always re-enable controls and show an error message

*For any* HTTP error status code (4xx, 5xx) or network failure returned by the Webhook_API, the app should display a non-empty error message and re-enable both the textarea and the Send button.

**Validates: Requirements 5.7**

---

### Property 8: Response type routing is exhaustive and correct

*For any* API response string, the parsed result should be routed to exactly one card component: plain text → AssistantResponseCard, `type:"email"` JSON → EmailPreviewCard, `type:"summary"` JSON → SummaryCard, other JSON → key-value block, invalid JSON → AssistantResponseCard.

**Validates: Requirements 6.1, 6.2, 6.3, 6.4, 6.5**

---

### Property 9: Email Save Draft always creates a correctly-typed History entry

*For any* email content displayed in an EmailPreviewCard, clicking "Save Draft" should append a HistoryEntry to localStorage with `responseType` equal to `"Email Draft"` and a `preview` containing the first characters of the email body.

**Validates: Requirements 7.4**

---

### Property 10: History entries are always stored and sorted correctly

*For any* sequence of successful request/response pairs, the History panel should display all entries sorted by `timestamp` in strictly descending order, and each entry should contain the prompt, response type, timestamp, and preview snippet.

**Validates: Requirements 8.1, 8.2**

---

### Property 11: History deletion always removes exactly the targeted entry

*For any* history list of any size, deleting a specific entry by its `id` should result in a list that contains all original entries except the deleted one, with no other entries modified.

**Validates: Requirements 8.4**

---

### Property 12: Settings panel always reflects the current user's profile

*For any* authenticated user, the Settings panel should display the exact name and email stored in localStorage.

**Validates: Requirements 9.1**

---

### Property 13: Theme toggle always persists and applies immediately

*For any* current theme value, toggling the theme should update the `icst_theme` localStorage key to the opposite value and apply the corresponding CSS class to the document root immediately.

**Validates: Requirements 9.3**

---

## Error Handling

### API Errors

All API calls go through `services/api.js`. The `sendMessage` function wraps `fetch` and normalizes errors:

```
sendMessage(payload) → Promise<string>
  - Network failure → throws Error("Network error. Please check your connection.")
  - HTTP 4xx → throws Error("Request failed: <status text>")
  - HTTP 5xx → throws Error("Server error. Please try again later.")
  - Success → returns response body as string
```

The `WorkspaceArea` component catches these errors and passes the message to `ErrorBanner`. Controls are re-enabled in the `finally` block of the async handler, guaranteeing they are never left disabled regardless of outcome.

### Parsing Errors

`utils/parseResponse.js` uses a try/catch around `JSON.parse`. Any parse failure returns `{ kind: 'text', data: rawString }`. This means the app never crashes on unexpected API responses.

### Form Validation Errors

Login and PromptInput validation is synchronous and runs before any async operation. Errors are stored in local component state and displayed inline. No global error state is needed for validation.

### localStorage Errors

`utils/storage.js` wraps all `localStorage` calls in try/catch to handle `QuotaExceededError` and private browsing restrictions. On failure, the app continues in-memory without persistence and optionally shows a non-blocking warning.

---

## Testing Strategy

### Unit Tests (Vitest + React Testing Library)

Focus on specific examples, edge cases, and component rendering:

- **LoginPage**: valid submission, empty name error, invalid email error, auto-redirect when credentials exist
- **PromptInput**: empty submit error, keyboard shortcut (Ctrl+Enter), disabled state during processing
- **ResponseRenderer**: correct card selection for each response type
- **EmailPreviewCard**: all four action buttons present and functional
- **HistoryPanel**: empty state message, entry list rendering, delete action
- **SettingsPanel**: profile display, logout clears localStorage
- **utils/parseResponse**: plain text, valid email JSON, valid summary JSON, unknown JSON, invalid JSON
- **utils/storage**: read/write/clear operations, QuotaExceededError handling

### Property-Based Tests (fast-check)

Uses [fast-check](https://github.com/dubzzz/fast-check) — a mature, TypeScript-native property-based testing library for JavaScript.

Each property test runs a minimum of **100 iterations**.

Tag format per test: `// Feature: icst-smart-email-assistant, Property N: <property text>`

| Property | Test Description | Generators |
|----------|-----------------|------------|
| P1 | Valid login persists credentials | `fc.string({ minLength: 1 })` for name, `fc.emailAddress()` for email |
| P2 | Invalid emails are rejected | `fc.string()` filtered to exclude valid email patterns |
| P3 | Sidebar toggle idempotence | `fc.boolean()` for initial state |
| P4 | Welcome card shows correct name | `fc.string({ minLength: 1 })` for user name |
| P5 | Quick actions produce distinct non-empty prompts | `fc.constantFrom('email', 'summarize', 'rewrite', 'announcement')` |
| P6 | API payload structure for any message | `fc.string({ minLength: 1 })` for message, `fc.string({ minLength: 1 })` for user name |
| P7 | API errors re-enable controls | `fc.constantFrom(400, 401, 403, 404, 500, 502, 503)` for status codes |
| P8 | Response routing is exhaustive | `fc.oneof(fc.string(), fc.record({type: fc.constant('email'), ...}), ...)` |
| P9 | Save Draft creates correct History entry | `fc.record({ subject: fc.string(), greeting: fc.string(), body: fc.string(), closing: fc.string() })` |
| P10 | History sorted descending | `fc.array(fc.record({ id: fc.uuid(), timestamp: fc.integer() }), { minLength: 1 })` |
| P11 | History deletion removes exactly one entry | `fc.array(historyEntryArb, { minLength: 1 })` with random index selection |
| P12 | Settings shows correct user profile | `fc.record({ name: fc.string({ minLength: 1 }), email: fc.emailAddress() })` |
| P13 | Theme toggle persists and applies | `fc.constantFrom('light', 'dark')` for initial theme |

### Integration / Smoke Tests

- App loads and renders SplashScreen without crashing (smoke)
- SplashScreen transitions to LoginPage after 2500ms (example with fake timers)
- Full login → dashboard flow with mocked localStorage (example)
- Responsive layout at 320px, 768px, 1280px viewports (example)
