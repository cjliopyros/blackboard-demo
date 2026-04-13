import Link from 'next/link';
import { Session } from '@/types';

function timeAgo(dateString: string): string {
  const seconds = Math.floor(
    (Date.now() - new Date(dateString).getTime()) / 1000
  );
  if (seconds < 60) return 'just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export default function SessionCard({ session }: { session: Session }) {
  return (
    <Link
      href={`/session/${session.id}`}
      className="block rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition hover:border-gray-300 hover:shadow-md"
    >
      <h3 className="font-semibold text-gray-900">{session.title}</h3>
      <p className="mt-1 text-sm text-gray-600">{session.subject}</p>
      <p className="mt-3 text-xs text-gray-400">
        {timeAgo(session.updated_at)}
      </p>
    </Link>
  );
}
