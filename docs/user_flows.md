# AI Study Coach — User Flows

> Step-by-step documentation of every user-facing flow in the app.
> Each flow describes the trigger, UI states, backend operations, and error handling.

---

## Flow 1: Authentication (Login)

**Route:** `/login`

**Trigger:** Unauthenticated user visits any protected route, or navigates to `/login` directly.

### Steps

1. User lands on the login page.
2. User clicks "Sign in with Discord".
3. Supabase Auth redirects to Discord's OAuth consent screen.
4. User authorizes the app on Discord.
5. Discord redirects back to the app's OAuth callback URL.
6. Supabase exchanges the code for a session and sets auth cookies.
7. App redirects the user to `/dashboard`.

### Backend Operations

- Supabase Auth handles the full OAuth exchange — no custom token logic.
- On first login, Supabase automatically creates a row in `auth.users`.
- Auth middleware on protected routes checks for a valid session; redirects to `/login` if missing.

### Error States

| Condition | Behavior |
|-----------|----------|
| User denies Discord consent | Redirect back to `/login` with an error message |
| OAuth callback fails | Display generic auth error on `/login` |
| Session cookie expired/invalid | Redirect to `/login` on next protected route visit |

---

## Flow 2: Logout

**Trigger:** User clicks a logout button (available in the nav/header).

### Steps

1. User clicks "Sign out".
2. Client calls `supabase.auth.signOut()`.
3. Session cookie is cleared.
4. User is redirected to `/login`.

### Backend Operations

- Supabase invalidates the session server-side.
- No audit log entry for logout in the MVP (could be added).

---

## Flow 3: Dashboard (Session List)

**Route:** `/dashboard`

**Trigger:** Authenticated user navigates to the dashboard (default landing after login).

### Steps

1. Page loads and fetches all sessions for the current user, ordered by `updated_at` descending.
2. Sessions are displayed as a list/grid showing title, subject, and last activity time.
3. User can click a session to open it (→ Flow 5).
4. User can click "New Session" to create one (→ Flow 4).

### Backend Operations

- Query: `SELECT * FROM sessions WHERE user_id = auth.uid() ORDER BY updated_at DESC`
- RLS ensures only the user's own sessions are returned.

### UI States

| State | Display |
|-------|---------|
| Loading | Skeleton/spinner while sessions are fetched |
| Empty (no sessions) | Empty state with prompt to create a first session |
| Has sessions | Session list with title, subject, and relative timestamp |

---

## Flow 4: Create a New Session

**Route:** `/dashboard` (modal or inline form) → redirects to `/session/[id]`

**Trigger:** User clicks "New Session" on the dashboard.

### Steps

1. A form appears with fields:
   - **Title** (required) — e.g. "Organic Chemistry - Chapter 4"
   - **Subject** (required) — e.g. "Organic Chemistry"
   - **Context** (optional) — textarea for pasting notes, syllabus excerpts, etc.
2. User fills in the form and clicks "Create".
3. App inserts a new row into `sessions`.
4. App logs a `session_created` audit event.
5. User is redirected to `/session/[id]` for the new session.
6. If context was provided, the coach sends an initial response engaging with the material.

### Backend Operations

- Insert into `sessions` with `user_id = auth.uid()`.
- Insert into `audit_log` with action `session_created` and metadata `{ "session_title": "..." }`.
- If context is present, automatically trigger the first LLM call (→ Flow 6, step 3 onward).

### Validation

| Field | Rule |
|-------|------|
| Title | Required, non-empty |
| Subject | Required, non-empty |
| Context | Optional, no length limit in MVP |

### Error States

| Condition | Behavior |
|-----------|----------|
| Missing required fields | Inline validation errors, form not submitted |
| DB insert fails | Toast/banner error, form stays open with data preserved |

---

## Flow 5: Open an Existing Session

**Route:** `/session/[id]`

**Trigger:** User clicks a session on the dashboard, or navigates directly via URL.

### Steps

1. Page loads and fetches the session record by ID.
2. App verifies the session belongs to the current user (RLS handles this).
3. App fetches message history for the session, ordered by `created_at` ascending.
4. App fetches `session_insights` for the session.
5. Chat window renders with prior messages.
6. Insights panel renders with topics, gaps, and next steps.
7. App logs a `session_loaded` audit event.
8. User can type a new message (→ Flow 6).

### Backend Operations

- Query session: `SELECT * FROM sessions WHERE id = :id`
- Query messages: `SELECT * FROM messages WHERE session_id = :id ORDER BY created_at ASC`
- Query insights: `SELECT * FROM session_insights WHERE session_id = :id`
- Insert audit log: action `session_loaded`.
- All queries are RLS-protected.

### UI States

| State | Display |
|-------|---------|
| Loading | Skeleton for chat area and insights panel |
| Session not found / unauthorized | 404 or redirect to dashboard |
| No messages yet | Empty chat with a prompt to start the conversation |
| Has messages, no insights yet | Chat renders; insights panel shows empty/placeholder state |
| Fully loaded | Chat thread + populated insights sidebar |

---

## Flow 6: Send a Message & Receive Streaming Response

**Route:** `/session/[id]`

**Trigger:** User types a message and presses Enter or clicks Send.

### Steps

1. User types a message in the input field.
2. User submits the message (Enter key or Send button).
3. **Optimistic UI:** The user's message immediately appears in the chat thread.
4. App inserts the user message into `messages`.
5. App logs a `message_sent` audit event.
6. App sends a POST request to `/api/chat` with the session ID and message content.
7. The API route:
   - Loads the session context (subject, initial notes).
   - Loads the last N messages (sliding window, default 10).
   - Loads current `session_insights`.
   - Builds the full prompt (system prompt + context + history + insights).
   - Calls OpenAI with `stream: true`.
   - Pipes the response back as a `ReadableStream`.
8. **Streaming UI:** An assistant message bubble appears and tokens are appended as they arrive.
9. Once streaming completes, the full assistant message is inserted into `messages`.
10. App sends a POST request to `/api/insights` to extract structured data.
11. The insights API:
    - Makes a non-streaming LLM call with the conversation + a structured output schema.
    - Upserts the result into `session_insights`.
    - Returns the updated insights.
12. Insights panel updates with new topics, gaps, and next steps.
13. Session `updated_at` is refreshed.

### Backend Operations (Summary)

| Step | Operation |
|------|-----------|
| 4 | `INSERT INTO messages (session_id, role, content) VALUES (:id, 'user', :content)` |
| 5 | `INSERT INTO audit_log ...` with action `message_sent` |
| 7 | `/api/chat` — builds context, streams OpenAI response |
| 9 | `INSERT INTO messages (session_id, role, content) VALUES (:id, 'assistant', :content)` |
| 11 | `/api/insights` — structured extraction, `UPSERT INTO session_insights` |
| 13 | `UPDATE sessions SET updated_at = now() WHERE id = :id` |

### UI States During Flow

| Phase | UI |
|-------|----|
| User submits | Input clears; user bubble appears instantly |
| Waiting for stream | Assistant bubble appears with typing/loading indicator |
| Streaming | Tokens append to the assistant bubble in real time |
| Stream complete | Assistant bubble finalized; insights panel shows brief loading state |
| Insights updated | Sidebar refreshes with new data |

### Error States

| Condition | Behavior |
|-----------|----------|
| Network error on send | Toast error; user message stays in input for retry |
| OpenAI API error / timeout | Error message in chat thread (e.g. "Coach is unavailable, try again") |
| Insights extraction fails | Chat still works; insights panel retains previous state; fail silently |
| Rate limit hit | Display a message asking the user to wait before sending again |

---

## Flow 7: View Insights Panel

**Route:** `/session/[id]` (sidebar)

**Trigger:** Insights panel is always visible alongside the chat when a session is open.

### Steps

1. On session load, `session_insights` are fetched and displayed.
2. Panel shows three sections:
   - **Topics Covered** — list of topics the student has discussed.
   - **Knowledge Gaps** — areas where the student's understanding is weak.
   - **Next Steps** — concrete suggestions for what to study next.
3. After each assistant response, the panel refreshes with updated data.

### UI States

| State | Display |
|-------|---------|
| No insights yet (new session) | Placeholder text (e.g. "Start chatting to see insights here") |
| Insights loading after response | Brief loading indicator in the panel |
| Insights populated | Bulleted lists for each section |

---

## Flow 8: View Audit Log

**Route:** `/audit-log`

**Trigger:** User navigates to the audit log page via nav link.

### Steps

1. Page loads and fetches audit log entries, ordered by `created_at` descending.
2. Entries are displayed in a table or list showing:
   - Timestamp
   - User (email or ID)
   - Action type
   - Associated session (title, if applicable)
3. User can filter by action type and/or session.
4. Log is read-only — no edit or delete actions.

### Backend Operations

- Query: `SELECT * FROM audit_log ORDER BY created_at DESC LIMIT :limit OFFSET :offset`
- Joins to `sessions` for session title display, and to `auth.users` for user email.
- RLS allows all authenticated users to read.

### UI States

| State | Display |
|-------|---------|
| Loading | Skeleton/spinner |
| Empty | "No activity logged yet" message |
| Has entries | Paginated table with filters |

### Filters

| Filter | Behavior |
|--------|----------|
| Action type | Dropdown: All, `session_created`, `message_sent`, `session_loaded` |
| Session | Dropdown or search: filter entries by a specific session |

---

## Flow 9: Navigation

**Trigger:** Persistent nav element available on all authenticated pages.

### Navigation Items

| Label | Route | Description |
|-------|-------|-------------|
| Dashboard | `/dashboard` | Session list (home for authenticated users) |
| Audit Log | `/audit-log` | Activity log viewer |
| Sign Out | — | Triggers logout flow (→ Flow 2) |

### Behavior

- Active route is visually highlighted.
- On mobile (if responsive layout is implemented), nav collapses to a hamburger menu.
- Unauthenticated users see only the login page — no nav.

---

## Page Map

```
/login              → Flow 1 (Authentication)
/dashboard          → Flow 3 (Session List) + Flow 4 (Create Session)
/session/[id]       → Flow 5 (Open Session) + Flow 6 (Chat) + Flow 7 (Insights)
/audit-log          → Flow 8 (Audit Log Viewer)
```
