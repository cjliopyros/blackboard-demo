# AI Study Coach — Project Overview

> **Purpose:** Weekend demo project for Blackboard AI Product Engineer interview (Tuesday 4/14/26).
> Demonstrates architectural fluency with AI-native product patterns: streaming LLM responses,
> persistent session/context state, structured outputs, event logging, and multi-tenant data design.
> Stack mirrors the target role: Next.js + TypeScript + Supabase + OpenAI API.

---

## What This Is

A lightweight AI academic coaching web app. A student pastes in course material or describes a
topic they're studying, and the coach helps them understand it — asking questions, identifying
gaps, suggesting next steps. The app maintains session context so the coach "remembers" what
was covered and builds on it over time.

This is not trying to replicate Blackboard's full product. The goal is to demonstrate:

- End-to-end ownership of an AI-native feature (data → orchestration → UI)
- Streaming LLM responses with structured output extraction
- Persistent state/context design (how do you feed prior context back into the model?)
- Event logging that mirrors institutional compliance patterns (audit trail of interactions)
- Clean, functional UI that doesn't look like a toy

---

## Core User Flow

1. **Student lands on the app** — simple auth (magic link or OAuth via Supabase)
2. **Student creates a session** — gives it a name/subject (e.g. "Organic Chemistry - Chapter 4")
3. **Student provides context** — pastes in notes, a syllabus excerpt, or just describes what they're studying
4. **Coach responds** — streaming response that engages with the material (explains, quizzes, identifies weak spots)
5. **Structured sidebar updates** — alongside the chat, a panel shows: topics covered, identified knowledge gaps, suggested next steps (extracted via structured output from the LLM)
6. **Session persists** — student can return later; prior context is loaded back in and the coach picks up where it left off
7. **Activity is logged** — every interaction is written to an audit log table (user, timestamp, action type, session)
8. **Audit log viewer** — a simple page listing all logged actions, filterable by session or action type; useful for demoing compliance awareness live

---

## Demo Seed Data

Since this app may be demoed live during the interview, pre-populated demo content should be
ready to go from the start — no typing from scratch during a screen share. The goal is to have
at least 2-3 realistic sessions already in the app that showcase the full feature set.

### Suggested Demo Sessions

**Session 1 — Organic Chemistry (Science / Concept-heavy)**
- Subject: `Organic Chemistry`
- Context: A paste of notes covering reaction mechanisms — SN1 vs SN2, nucleophiles,
  leaving groups, stereochemistry effects. Realistic student notes with some gaps and
  imprecision baked in so the coach has something to identify.
- Why: Demonstrates the coach picking up on weak understanding and asking probing questions.

**Session 2 — U.S. History Essay Prep (Humanities / Writing-focused)**
- Subject: `AP U.S. History`
- Context: A prompt for an essay on the causes of the Civil War, plus bullet-point notes
  the student has gathered. The notes are decent but unstructured.
- Why: Demonstrates the coach helping organize thinking and identify gaps in an argument,
  not just factual recall.

**Session 3 — Intro to Statistics (Math / Problem-solving)**
- Subject: `Statistics 101`
- Context: Notes on hypothesis testing — p-values, null hypothesis, Type I/II errors.
  Student expresses confusion about when to reject the null hypothesis.
- Why: Demonstrates the coach handling a student who knows they're confused — and the
  structured output surfacing clear knowledge gaps and concrete next steps.

### Implementation Notes

- Create a `seed.ts` script (or SQL seed file in `/supabase/migrations/`) that inserts these
  sessions and a sample message history under a dedicated demo user account
- The demo user should be a real Discord OAuth account you control — log in once, grab the
  UUID, and hardcode it into the seed script
- Each demo session should have at least 4-6 messages already exchanged so the coach
  interface doesn't look empty
- `session_insights` should also be pre-populated for each session so the sidebar panel
  renders with realistic topics/gaps/next steps on load
- Make the seed script re-runnable (upsert, not insert) so you can reset the demo state
  cleanly if anything gets messy before or during the interview

---

## Features

### MVP (Must Ship by Sunday Night)

- [ ] Auth — Discord OAuth via Supabase
- [ ] Session creation — name + subject + optional context paste
- [ ] Chat interface — user input → streaming LLM response
- [ ] Persistent session history — messages stored in DB, reloaded on return
- [ ] Structured output panel — topics, gaps, next steps extracted from LLM response
- [ ] Basic audit log — table capturing every user action with timestamp
- [ ] Audit log viewer page — browse logged actions (all authenticated users can read; no admin role needed for demo)

### Nice to Have (If Time Allows)

- [ ] Multiple sessions per user (session list/switcher)
- [ ] Ability to upload a text file as context (e.g. paste a PDF's text content)
- [ ] Simple progress indicator — % of suggested next steps marked complete
- [ ] Responsive mobile layout

### Explicitly Out of Scope

- File/PDF parsing
- Vector store / RAG (worth discussing architecturally in the interview, but not building)
- Real-time multiplayer / shared sessions
- Billing / usage limits

---

## Data Model (Initial)

```
users
  id            uuid  PK (managed by Supabase auth)
  email         text
  created_at    timestamptz

sessions
  id            uuid  PK
  user_id       uuid  FK → users.id
  title         text
  subject       text
  context       text        -- initial context/notes the student provided
  created_at    timestamptz
  updated_at    timestamptz

messages
  id            uuid  PK
  session_id    uuid  FK → sessions.id
  role          text        -- 'user' | 'assistant'
  content       text
  created_at    timestamptz

session_insights
  id            uuid  PK
  session_id    uuid  FK → sessions.id
  topics        text[]      -- extracted topics covered
  gaps          text[]      -- identified knowledge gaps
  next_steps    text[]      -- suggested next steps
  updated_at    timestamptz -- overwritten on each LLM response

audit_log
  id            uuid  PK
  user_id       uuid  FK → users.id
  session_id    uuid  nullable FK → sessions.id
  action        text        -- e.g. 'session_created', 'message_sent', 'session_loaded'
  metadata      jsonb       -- flexible payload for additional context
  created_at    timestamptz
```

**RLS Notes:**
- `sessions`, `messages`, `session_insights` all scoped to `auth.uid() = user_id`
- `audit_log` readable by all authenticated users (kept simple for demo purposes — a production app would scope this to an admin role)

---

## AI / LLM Design

### Model
OpenAI `gpt-4o` (or `gpt-4o-mini` for cost during development)

### Context Strategy
On each new message, the prompt includes:
1. System prompt defining the coach's behavior
2. The session's initial context (student's notes/subject)
3. The last N messages (sliding window — start with last 10, adjust as needed)
4. The current session insights (topics/gaps/next steps) so the coach knows what's been covered

### Streaming
Use the OpenAI streaming API (`stream: true`) and pipe chunks to the client via a Next.js Route Handler using `ReadableStream`. The UI renders tokens as they arrive.

### Structured Output Extraction
After streaming the conversational response, make a second (non-streaming) call with a structured output schema to extract:
```json
{
  "topics_covered": ["string"],
  "knowledge_gaps": ["string"],
  "suggested_next_steps": ["string"]
}
```
Write the result to `session_insights` and push an update to the sidebar. (Alternative: use a single call with tool use / function calling — worth exploring.)

### System Prompt (Draft)
```
You are an AI academic coach helping a student understand their coursework.
Your job is to guide them toward understanding — not just give them answers.
Ask clarifying questions. Identify where their understanding is shaky.
Suggest concrete next steps. Be encouraging but honest.
Keep responses focused and digestible — no walls of text.
```

---

## Tech Stack

| Layer | Choice | Notes |
|---|---|---|
| Framework | Next.js 14+ (App Router) | API routes as Route Handlers |
| Language | TypeScript | Strict mode |
| Styling | Tailwind CSS | Utility-first; keep it clean |
| Auth | Supabase Auth | Discord OAuth — consistent with other projects |
| Database | Supabase (PostgreSQL) | RLS enabled from the start |
| ORM / Query | Supabase JS client | Direct; no additional ORM needed at this scale |
| LLM | OpenAI API | gpt-4o or gpt-4o-mini |
| Streaming | Route Handler + ReadableStream | Native Next.js; no extra libs needed |
| Deployment | Vercel | Zero-config for Next.js |

---

## Repo Structure (Suggested)

```
/
├── app/
│   ├── (auth)/
│   │   └── login/
│   ├── dashboard/               # session list
│   ├── session/[id]/            # main coach interface
│   ├── audit-log/               # audit log viewer
│   └── api/
│       ├── chat/route.ts        # streaming LLM endpoint
│       └── insights/route.ts    # structured output extraction
├── components/
│   ├── ChatWindow.tsx
│   ├── MessageBubble.tsx
│   ├── InsightsPanel.tsx
│   └── SessionHeader.tsx
├── lib/
│   ├── supabase/
│   │   ├── client.ts
│   │   └── server.ts
│   ├── openai.ts               # client init + shared helpers
│   └── prompts.ts              # system prompt + context builder
├── types/
│   └── index.ts                # shared DB + API types
├── supabase/
│   └── migrations/             # SQL migration files
└── .env.local.example
```

---

## Interview Talking Points This Project Demonstrates

- **Streaming LLM responses** — Route Handler piping OpenAI stream to the client
- **Structured outputs** — extracting typed data from LLM responses alongside free-form chat
- **Context/state management** — how prior session history is fed back into the model; windowing strategy
- **Schema design for evolving products** — `session_insights` as a separate table so it can grow independently; `metadata jsonb` on audit log for flexibility
- **Audit logging + viewer** — mirrors FERPA/SOC2 concerns mentioned in the JD; viewer page makes it tangible during a live demo rather than just claiming it exists
- **RLS from day one** — data isolation baked in, not bolted on
- **AI-assisted development workflow** — use Claude Code to build this; be ready to describe exactly how you directed it

---

## Build Order (Recommended)

**Saturday**
1. Repo setup — Next.js + Supabase + Tailwind + TypeScript
2. Auth flow (Discord OAuth via Supabase)
3. DB schema + migrations (all tables above)
4. Session creation UI + basic layout
5. Write seed script with demo sessions + message history (do this early so the app always has content to demo)

**Sunday**
6. Chat interface — user input, message display
7. Streaming API route + OpenAI integration
8. Session persistence — load prior messages on return
9. Structured output extraction + insights panel
10. Audit logging (lightweight — just fire-and-forget inserts)
11. Deploy to Vercel

**Monday Morning (if needed)**
- Polish UI, fix obvious rough edges
- Add a README with architecture notes (useful to have open during interview)
- Sanity check the demo flow end-to-end