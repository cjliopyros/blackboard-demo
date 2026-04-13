import Link from 'next/link';
import { Session } from '@/types';

export default function SessionHeader({ session }: { session: Session }) {
  return (
    <div className="flex items-center gap-4 border-b border-gray-200 bg-white px-4 py-3">
      <div className="min-w-0 flex-1">
        <h1 className="truncate font-semibold text-gray-900">{session.title}</h1>
        <p className="text-sm text-gray-600">{session.subject}</p>
      </div>
    </div>
  );
}
