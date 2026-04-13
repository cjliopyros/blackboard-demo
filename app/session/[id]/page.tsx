import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { Message, Session, SessionInsights } from '@/types';
import SessionView from '@/components/SessionView';
import SessionSidebar from '@/components/SessionSidebar';

export default async function SessionPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect('/login');

  const [sessionRes, messagesRes, insightsRes, allSessionsRes] =
    await Promise.all([
      supabase.from('sessions').select('*').eq('id', id).single(),
      supabase
        .from('messages')
        .select('*')
        .eq('session_id', id)
        .order('created_at', { ascending: true })
        .returns<Message[]>(),
      supabase
        .from('session_insights')
        .select('*')
        .eq('session_id', id)
        .maybeSingle<SessionInsights>(),
      supabase
        .from('sessions')
        .select('*')
        .order('updated_at', { ascending: false })
        .returns<Session[]>(),
    ]);

  if (!sessionRes.data) redirect('/dashboard');

  // Audit log for session_loaded (awaited on server to ensure it completes)
  await supabase.from('audit_log').insert({
    user_id: user.id,
    session_id: id,
    action: 'session_loaded',
    metadata: {},
  });

  return (
    <div className="flex min-h-0 flex-1 overflow-hidden">
      <SessionSidebar
        sessions={allSessionsRes.data ?? []}
        activeSessionId={id}
      />
      <div className="flex min-h-0 flex-1 flex-col">
        <SessionView
          sessionId={id}
          userId={user.id}
          initialMessages={messagesRes.data ?? []}
          initialInsights={insightsRes.data ?? null}
        />
      </div>
    </div>
  );
}
