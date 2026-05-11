# Requirements Document

## Introduction

ICST Smart Email Assistant is a web application that provides academic and professional communication assistance. Users can draft emails, rewrite messages, generate summaries, and compose announcements through a conversational AI interface powered by a live webhook API. The application targets students and academic professionals who need help crafting formal, polished communications.

## Glossary

- **App**: The ICST Smart Email Assistant web application
- **Assistant**: The AI backend service accessed via the webhook API
- **Webhook_API**: The external endpoint at `https://smaragent6969.app.n8n.cloud/webhook/chat-ai`
- **User**: An authenticated person using the App
- **Session**: An active authenticated period from login to logout
- **Request**: A message submitted by the User to the Assistant
- **Response**: The reply returned by the Webhook_API for a given Request
- **EmailPreviewCard**: A UI component that renders structured email responses with subject, greeting, body, and closing fields
- **AssistantResponseCard**: A UI component that renders plain text responses from the Assistant
- **SummaryCard**: A UI component that renders structured summary responses with a title and bullet points
- **MessageCard**: A UI component that renders short announcement or message responses
- **History**: A persistent record of past Requests and Responses stored in localStorage
- **Sidebar**: The navigation panel containing links to main App sections
- **Dashboard**: The main workspace view where Users interact with the Assistant
- **Quick_Action**: A predefined prompt shortcut button (Draft Email, Summarize, Rewrite, Announcement)
- **Theme**: The visual color scheme preference selected by the User (light or dark)

---

## Requirements

### Requirement 1: Splash Screen

**User Story:** As a visitor, I want to see a branded splash screen on first load, so that I understand the purpose of the application before entering.

#### Acceptance Criteria

1. WHEN the App is loaded for the first time in a browser session, THE App SHALL display a splash screen showing the application name "ICST Smart Email Assistant" and a brief tagline.
2. WHEN the splash screen is displayed, THE App SHALL automatically transition to the login page after 2500 milliseconds.
3. WHEN the splash screen is displayed, THE App SHALL render a loading animation or progress indicator.

---

### Requirement 2: User Authentication

**User Story:** As a visitor, I want to log in with my name and email, so that the App can personalize my experience and track my session.

#### Acceptance Criteria

1. WHEN the splash screen transition completes, THE App SHALL display a login page with fields for name and email address.
2. WHEN the User submits the login form with a non-empty name and a valid email format, THE App SHALL store the User's name and email in localStorage and navigate to the Dashboard.
3. IF the User submits the login form with an empty name field, THEN THE App SHALL display an inline validation error message on the name field.
4. IF the User submits the login form with an invalid or empty email field, THEN THE App SHALL display an inline validation error message on the email field.
5. WHEN the App is loaded and valid User credentials exist in localStorage, THE App SHALL skip the login page and navigate directly to the Dashboard.
6. WHEN the User clicks the logout button in the Settings panel, THE App SHALL clear the User's credentials from localStorage and navigate to the login page.

---

### Requirement 3: Dashboard Layout

**User Story:** As a User, I want a structured dashboard with clear navigation, so that I can access all features efficiently.

#### Acceptance Criteria

1. THE Dashboard SHALL display a top Navbar containing the application name, a subtitle, a user profile icon, and an Assistant status indicator.
2. THE Dashboard SHALL display a Sidebar containing navigation links for: New Request, Email Drafts, Summaries, Announcements, History, and Settings.
3. THE Dashboard SHALL display a main workspace area to the right of the Sidebar.
4. WHEN the viewport width is below 768 pixels, THE App SHALL collapse the Sidebar into a hidden drawer accessible via a hamburger menu button.
5. WHEN the User taps the hamburger menu button on a mobile viewport, THE App SHALL toggle the Sidebar drawer open or closed.
6. WHILE the Assistant is processing a Request, THE App SHALL display an "Online / Processing" status in the Navbar status indicator.
7. WHILE the Assistant is idle, THE App SHALL display an "Online / Ready" status in the Navbar status indicator.

---

### Requirement 4: Main Workspace Welcome State

**User Story:** As a User, I want a welcoming initial state in the workspace, so that I understand what the Assistant can do and how to get started.

#### Acceptance Criteria

1. WHEN the User navigates to the Dashboard and no active Request or Response exists, THE Dashboard SHALL display a welcome card with the User's name and a description of available capabilities.
2. THE Dashboard SHALL display Quick_Action buttons labeled "Draft Email", "Summarize", "Rewrite", and "Announcement" in the welcome state.
3. WHEN the User clicks a Quick_Action button, THE App SHALL pre-populate the input textarea with a contextual prompt corresponding to that action type.

---

### Requirement 5: Request Input and Submission

**User Story:** As a User, I want to type a message and send it to the Assistant, so that I can receive AI-generated academic communication assistance.

#### Acceptance Criteria

1. THE Dashboard SHALL display a multiline textarea input with the placeholder text "Describe what you need help with...".
2. WHEN the User clicks the Send button with a non-empty textarea, THE App SHALL POST a JSON payload `{"message": "<user input>", "type": "general", "user": "<User name>"}` to the Webhook_API.
3. IF the User clicks the Send button with an empty textarea, THEN THE App SHALL display an error message indicating that a message is required.
4. WHILE a Request is being processed, THE App SHALL disable the Send button and the textarea to prevent duplicate submissions.
5. WHILE a Request is being processed, THE App SHALL display a loading indicator in the response display area.
6. WHEN the User presses Ctrl+Enter or Cmd+Enter in the textarea, THE App SHALL submit the Request.
7. IF the Webhook_API returns an HTTP error status or a network failure occurs, THEN THE App SHALL display a descriptive error message in the response display area and re-enable the input controls.

---

### Requirement 6: Response Parsing and Rendering

**User Story:** As a User, I want the Assistant's response rendered in a clear, structured format, so that I can easily read and use the content.

#### Acceptance Criteria

1. WHEN the Webhook_API returns a plain text Response, THE App SHALL render the content in an AssistantResponseCard, preserving line breaks and paragraph spacing.
2. WHEN the Webhook_API returns a JSON Response with `type` equal to `"email"` containing `subject`, `greeting`, `body`, and `closing` fields, THE App SHALL render the content in an EmailPreviewCard.
3. WHEN the Webhook_API returns a JSON Response with `type` equal to `"summary"` containing a `title` field and a `points` array, THE App SHALL render the content in a SummaryCard displaying the title and each point as a bullet item.
4. WHEN the Webhook_API returns a JSON Response that is structured but does not match the `"email"` or `"summary"` types, THE App SHALL render the content in a formatted response block with key-value display.
5. IF the Webhook_API returns a Response that cannot be parsed as valid JSON, THEN THE App SHALL treat the Response as plain text and render it in an AssistantResponseCard.

---

### Requirement 7: EmailPreviewCard Actions

**User Story:** As a User, I want action buttons on email responses, so that I can copy, save, clear, or regenerate the drafted email.

#### Acceptance Criteria

1. WHEN an EmailPreviewCard is displayed, THE App SHALL render action buttons: "Copy", "Clear", "Save Draft", and "Regenerate".
2. WHEN the User clicks the "Copy" button on an EmailPreviewCard, THE App SHALL copy the full formatted email text to the system clipboard and display a brief confirmation message.
3. WHEN the User clicks the "Clear" button on an EmailPreviewCard, THE App SHALL remove the current Response from the display area and return the workspace to the input state.
4. WHEN the User clicks the "Save Draft" button on an EmailPreviewCard, THE App SHALL save the email content to the History with a type label of "Email Draft".
5. WHEN the User clicks the "Regenerate" button on an EmailPreviewCard, THE App SHALL resubmit the most recent Request to the Webhook_API and replace the current Response with the new one.

---

### Requirement 8: History Feature

**User Story:** As a User, I want to view my past requests and responses, so that I can reference or reuse previous work.

#### Acceptance Criteria

1. WHEN a Request receives a successful Response, THE App SHALL append a History entry containing the prompt text, response type, timestamp, and a preview snippet of the Response to localStorage.
2. WHEN the User navigates to the History section, THE App SHALL display all stored History entries sorted by timestamp in descending order.
3. WHEN the User clicks a History entry, THE App SHALL display the full Request and Response for that entry in the main workspace area.
4. WHEN the User clicks the delete icon on a History entry, THE App SHALL remove that entry from the History and update localStorage.
5. IF no History entries exist, THEN THE App SHALL display an empty state message in the History section.
6. THE App SHALL retain History entries across browser sessions by persisting them in localStorage.

---

### Requirement 9: Settings and Profile Panel

**User Story:** As a User, I want to manage my profile and preferences, so that I can personalize the App to my needs.

#### Acceptance Criteria

1. WHEN the User navigates to the Settings section, THE App SHALL display a profile panel showing the User's name and email address.
2. THE Settings panel SHALL provide a Theme preference toggle allowing the User to switch between light and dark modes.
3. WHEN the User toggles the Theme preference, THE App SHALL apply the selected Theme immediately across all App components and persist the preference in localStorage.
4. THE Settings panel SHALL provide a notifications toggle that enables or disables in-app notification messages.
5. WHEN the User clicks the logout button in the Settings panel, THE App SHALL clear all session data from localStorage and navigate to the login page.

---

### Requirement 10: Responsiveness and Visual Design

**User Story:** As a User, I want the App to look polished and work well on any device, so that I can use it on desktop, tablet, or mobile.

#### Acceptance Criteria

1. THE App SHALL render correctly and be fully usable at viewport widths of 320px, 768px, and 1280px.
2. THE App SHALL apply a navy and dark blue primary color palette with white and neutral secondary colors and blue accent highlights.
3. THE App SHALL use rounded card components with soft drop shadows for all content panels.
4. THE App SHALL apply smooth CSS transitions of 200 milliseconds or less for interactive state changes such as hover, focus, and panel open/close.
5. THE App SHALL use a consistent typographic scale with a readable base font size of at least 16px for body text.
