import { createClient } from '@/lib/supabase/server';
import { Session } from '@/types';
import SessionCard from '@/components/SessionCard';
import CreateSessionButton from '@/components/CreateSessionButton';

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: sessions } = await supabase
    .from('sessions')
    .select('*')
    .order('updated_at', { ascending: false })
    .returns<Session[]>();

  return (
    <div className="mx-auto w-full max-w-4xl flex-1 overflow-y-auto px-4 py-8">
      <div className="mb-8 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Study Sessions</h1>
        <CreateSessionButton />
      </div>

      {sessions && sessions.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {sessions.map((session) => (
            <SessionCard key={session.id} session={session} />
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-gray-200 bg-white p-12 text-center shadow-sm">
          <p className="text-lg text-gray-600">No study sessions yet.</p>
          <p className="mt-1 text-sm text-gray-400">
            Create one to get started with your AI coach.
          </p>
        </div>
      )}
    </div>
  );
}
