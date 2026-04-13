import { createClient } from '@/lib/supabase/server';
import AuditLogTable from '@/components/AuditLogTable';

export default async function AuditLogPage() {
  const supabase = await createClient();

  const { data: entries } = await supabase
    .from('audit_log')
    .select('*, sessions(title)')
    .order('created_at', { ascending: false })
    .limit(200);

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="mx-auto w-full max-w-5xl px-4 py-8">
        <h1 className="mb-6 text-2xl font-bold">Audit Log</h1>
        <AuditLogTable entries={entries ?? []} />
      </div>
    </div>
  );
}
