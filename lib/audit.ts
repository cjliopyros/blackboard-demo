import { SupabaseClient } from '@supabase/supabase-js';

export function logAction(
  supabase: SupabaseClient,
  userId: string,
  action: string,
  sessionId?: string | null,
  metadata?: Record<string, unknown>
) {
  supabase
    .from('audit_log')
    .insert({
      user_id: userId,
      session_id: sessionId ?? null,
      action,
      metadata: metadata ?? {},
    })
    .then(({ error }) => {
      if (error) console.error('Audit log error:', error);
    });
}
