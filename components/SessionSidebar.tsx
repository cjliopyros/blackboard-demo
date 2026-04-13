import Link from 'next/link';
import { Session } from '@/types';

export default function SessionSidebar({
  sessions,
  activeSessionId,
}: {
  sessions: Session[];
  activeSessionId: string;
}) {
  return (
    <div className="flex w-64 shrink-0 flex-col border-r border-gray-200 bg-white">
      <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3">
        <h2 className="text-sm font-semibold text-gray-900">Sessions</h2>
        <Link
          href="/dashboard"
          className="rounded-md px-2 py-1 text-xs font-medium text-indigo-600 transition hover:bg-gray-100"
        >
          + New
        </Link>
      </div>
      <nav className="flex-1 overflow-y-auto p-2">
        {sessions.map((session) => (
          <Link
            key={session.id}
            href={`/session/${session.id}`}
            className={`mb-1 block rounded-lg px-3 py-2.5 text-sm transition ${
              session.id === activeSessionId
                ? 'bg-indigo-50 text-indigo-700 font-medium'
                : 'text-gray-700 hover:bg-gray-100'
            }`}
          >
            <span className="block truncate">{session.title}</span>
            <span className="block truncate text-xs text-gray-400">
              {session.subject}
            </span>
          </Link>
        ))}
      </nav>
    </div>
  );
}
