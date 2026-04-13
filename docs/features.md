# AI Study Coach — Feature Checklist

> Derived from `docs/overview.md`. Track implementation progress here.

---

## Authentication

- [ ] Supabase project created and configured
- [ ] Discord OAuth provider enabled in Supabase dashboard
- [ ] Supabase Auth client initialized (`lib/supabase/client.ts`, `lib/supabase/server.ts`)
- [ ] Login page with Discord OAuth button (`app/(auth)/login/`)
- [ ] Auth callback route handling OAuth redirect
- [ ] Session/cookie management via Supabase middleware
- [ ] Protected routes redirect unauthenticated users to login
- [ ] Logout functionality

## Database & Schema

- [ ] `users` table (managed by Supabase Auth)
- [ ] `sessions` table — id, user_id, title, subject, context, created_at, updated_at
- [ ] `messages` table — id, session_id, role (`user` | `assistant`), content, created_at
- [ ] `session_insights` table — id, session_id, topics (`text[]`), gaps (`text[]`), next_steps (`text[]`), updated_at
- [ ] `audit_log` table — id, user_id, session_id (nullable), action, metadata (`jsonb`), created_at
- [ ] RLS policies: `sessions`, `messages`, `session_insights` scoped to `auth.uid() = user_id`
- [ ] RLS policy: `audit_log` readable by all authenticated users (simple approach for demo; production would use an admin role)
- [ ] SQL migrations committed to `supabase/migrations/`

## Session Management

- [ ] Session creation form — name + subject + optional context paste
- [ ] Session stored in DB on creation
- [ ] Session list / dashboard page (`app/dashboard/`)
- [ ] Session switcher — navigate between multiple sessions
- [ ] Session loads prior messages and insights on return
- [ ] Session header displays title and subject (`components/SessionHeader.tsx`)

## Chat Interface

- [ ] Chat window component (`components/ChatWindow.tsx`)
- [ ] Message bubble component (`components/MessageBubble.tsx`)
- [ ] User text input with send button
- [ ] Messages rendered in scrollable thread
- [ ] New messages appended to thread in real time
- [ ] Messages persisted to `messages` table on send/receive
- [ ] Prior message history loaded from DB when session is opened

## Streaming LLM Responses

- [ ] OpenAI client initialized (`lib/openai.ts`)
- [ ] Streaming API route handler (`app/api/chat/route.ts`)
- [ ] Route handler pipes OpenAI stream via `ReadableStream`
- [ ] UI renders tokens as they arrive (incremental display)
- [ ] System prompt defines coach behavior (`lib/prompts.ts`)
- [ ] Context strategy implemented:
  - [ ] System prompt included
  - [ ] Session initial context (student notes/subject) included
  - [ ] Sliding window of last N messages included
  - [ ] Current session insights included
- [ ] Model selection: `gpt-4o` (production) / `gpt-4o-mini` (development)

## Structured Output Extraction (Insights Panel)

- [ ] Insights API route (`app/api/insights/route.ts`)
- [ ] Second LLM call after chat response extracts structured data:
  - [ ] `topics_covered: string[]`
  - [ ] `knowledge_gaps: string[]`
  - [ ] `suggested_next_steps: string[]`
- [ ] Extracted insights written to `session_insights` table (upsert per session)
- [ ] Insights panel component (`components/InsightsPanel.tsx`)
- [ ] Sidebar displays topics covered, knowledge gaps, and next steps
- [ ] Panel updates after each assistant response

## Audit Logging

- [ ] Audit log inserts on key actions:
  - [ ] `session_created` — when a new session is created
  - [ ] `message_sent` — when a user sends a message
  - [ ] `session_loaded` — when a user opens an existing session
- [ ] Inserts are fire-and-forget (non-blocking)
- [ ] Each log entry captures: user_id, session_id, action, metadata, timestamp
- [ ] Audit log viewer page (`app/audit-log/`)
- [ ] Lists all logged actions with timestamp, user, action type, and session
- [ ] Filterable by session or action type
- [ ] Readable by all authenticated users (no admin role for demo simplicity)

## Demo Seed Data

- [ ] Seed script created (`seed.ts` or SQL in `supabase/migrations/`)
- [ ] Dedicated demo user account (Discord OAuth UUID hardcoded)
- [ ] Seed script is re-runnable (upsert logic, not raw insert)
- [ ] **Session 1 — Organic Chemistry**: SN1 vs SN2, nucleophiles, leaving groups, stereochemistry
  - [ ] 4-6 pre-populated messages
  - [ ] Pre-populated `session_insights`
- [ ] **Session 2 — AP U.S. History**: Civil War essay prep, bullet-point notes
  - [ ] 4-6 pre-populated messages
  - [ ] Pre-populated `session_insights`
- [ ] **Session 3 — Statistics 101**: Hypothesis testing, p-values, Type I/II errors
  - [ ] 4-6 pre-populated messages
  - [ ] Pre-populated `session_insights`

## UI & Styling

- [ ] Tailwind CSS configured
- [ ] Clean, non-toy layout and visual design
- [ ] Dashboard page with session list
- [ ] Main coach interface layout: chat + sidebar insights panel
- [ ] Responsive mobile layout *(nice to have)*

## Deployment

- [ ] Environment variables configured (`.env.local.example` committed)
- [ ] Deployed to Vercel
- [ ] End-to-end demo flow verified in production

---

## Nice to Have (If Time Allows)

- [ ] Multiple sessions per user with session list/switcher
- [ ] Text file upload as context input
- [ ] Progress indicator — % of suggested next steps marked complete
- [ ] Responsive mobile layout

## Explicitly Out of Scope

- File/PDF parsing
- Vector store / RAG
- Real-time multiplayer / shared sessions
- Billing / usage limits
