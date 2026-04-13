-- Session insights table (one row per session, upserted on each LLM response)
CREATE TABLE session_insights (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID NOT NULL UNIQUE REFERENCES sessions(id) ON DELETE CASCADE,
  topics TEXT[] DEFAULT '{}',
  gaps TEXT[] DEFAULT '{}',
  next_steps TEXT[] DEFAULT '{}',
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- RLS
ALTER TABLE session_insights ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view insights for own sessions"
  ON session_insights FOR SELECT
  USING (session_id IN (SELECT id FROM sessions WHERE user_id = auth.uid()));

CREATE POLICY "Users can insert insights for own sessions"
  ON session_insights FOR INSERT
  WITH CHECK (session_id IN (SELECT id FROM sessions WHERE user_id = auth.uid()));

CREATE POLICY "Users can update insights for own sessions"
  ON session_insights FOR UPDATE
  USING (session_id IN (SELECT id FROM sessions WHERE user_id = auth.uid()));
