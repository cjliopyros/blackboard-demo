# AI Study Coach — Claude Code Notes

## Project
- Weekend demo for Blackboard AI Product Engineer interview (4/14/26)
- Next.js 14+ App Router, TypeScript (strict), Tailwind CSS
- Supabase (Auth + PostgreSQL with RLS), OpenAI API
- Deploy target: Vercel

## Key Paths
- `docs/` — overview, features checklist, data models, user flows
- `types/index.ts` — shared DB + API types
- `lib/supabase/` — client.ts (browser), server.ts (server), middleware.ts (auth refresh)
- `lib/openai.ts` — OpenAI client init
- `lib/prompts.ts` — system prompt + context builder
- `lib/audit.ts` — fire-and-forget audit log helper
- `app/api/chat/route.ts` — streaming LLM endpoint
- `app/api/insights/route.ts` — structured output extraction
- `supabase/migrations/` — SQL schema + RLS policies

## Theme
- **Light mode only** — no dark class on html, no dark: prefixes
- See `docs/theme.md` for full color reference
- Page bg: `bg-gray-50`, surfaces: `bg-white`, primary text: `text-gray-900`
- Accent: `indigo-600` (buttons, active nav, focus rings)
- Insight colors: emerald-600 (topics), amber-600 (gaps), blue-600 (next steps)

## Conventions
- Server components for data fetching, client components for interactivity
- Supabase client: `createBrowserClient` (client), `createServerClient` (server/route handlers)
- OAuth callback at `/auth/callback` (not inside route group)
- Audit logging is fire-and-forget (no await blocking UI)
- Streaming via ReadableStream in Route Handlers
- Seed script uses service role key + upserts for re-runnability

## Commands
- `npm run dev` — dev server
- `npx tsx scripts/seed.ts` — seed demo data
