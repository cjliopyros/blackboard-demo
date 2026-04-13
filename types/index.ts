export type Session = {
  id: string;
  user_id: string;
  title: string;
  subject: string;
  context: string | null;
  created_at: string;
  updated_at: string;
};

export type Message = {
  id: string;
  session_id: string;
  role: 'user' | 'assistant';
  content: string;
  created_at: string;
};

export type SessionInsights = {
  id: string;
  session_id: string;
  topics: string[];
  gaps: string[];
  next_steps: string[];
  updated_at: string;
};

export type AuditLogEntry = {
  id: string;
  user_id: string;
  session_id: string | null;
  action: string;
  metadata: Record<string, unknown>;
  created_at: string;
};
