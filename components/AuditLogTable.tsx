'use client';

import { useState } from 'react';
import { AuditLogEntry } from '@/types';

const PAGE_SIZE = 25;

type AuditLogWithSession = AuditLogEntry & {
  sessions: { title: string } | null;
};

function formatTimestamp(dateString: string): string {
  return new Date(dateString).toLocaleString();
}

export default function AuditLogTable({
  entries,
}: {
  entries: AuditLogWithSession[];
}) {
  const [actionFilter, setActionFilter] = useState<string>('all');
  const [page, setPage] = useState(0);

  const actions = Array.from(new Set(entries.map((e) => e.action)));
  const filtered =
    actionFilter === 'all'
      ? entries
      : entries.filter((e) => e.action === actionFilter);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

  // Reset to first page when filter changes
  const handleFilterChange = (value: string) => {
    setActionFilter(value);
    setPage(0);
  };

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <select
          value={actionFilter}
          onChange={(e) => handleFilterChange(e.target.value)}
          className="rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-900 focus:border-indigo-500 focus:outline-none"
        >
          <option value="all">All Actions</option>
          {actions.map((action) => (
            <option key={action} value={action}>
              {action}
            </option>
          ))}
        </select>
        <span className="text-sm text-gray-400">
          {filtered.length} {filtered.length === 1 ? 'entry' : 'entries'}
        </span>
      </div>

      <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-gray-200 bg-gray-100">
            <tr>
              <th className="px-4 py-3 font-medium text-gray-600">
                Timestamp
              </th>
              <th className="px-4 py-3 font-medium text-gray-600">Action</th>
              <th className="px-4 py-3 font-medium text-gray-600">Session</th>
              <th className="px-4 py-3 font-medium text-gray-600">Metadata</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {paginated.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-gray-400">
                  No activity logged yet.
                </td>
              </tr>
            ) : (
              paginated.map((entry) => (
                <tr key={entry.id} className="hover:bg-gray-50">
                  <td className="whitespace-nowrap px-4 py-3 text-gray-700">
                    {formatTimestamp(entry.created_at)}
                  </td>
                  <td className="px-4 py-3">
                    <span className="rounded-md bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-700">
                      {entry.action}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-600">
                    {entry.sessions?.title ?? '—'}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-gray-400">
                    {Object.keys(entry.metadata).length > 0
                      ? JSON.stringify(entry.metadata)
                      : '—'}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="mt-4 flex items-center justify-between">
          <button
            onClick={() => setPage((p) => Math.max(0, p - 1))}
            disabled={page === 0}
            className="rounded-lg border border-gray-200 px-3 py-1.5 text-sm text-gray-600 transition hover:bg-gray-100 disabled:opacity-40"
          >
            Previous
          </button>
          <span className="text-sm text-gray-500">
            Page {page + 1} of {totalPages}
          </span>
          <button
            onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
            disabled={page >= totalPages - 1}
            className="rounded-lg border border-gray-200 px-3 py-1.5 text-sm text-gray-600 transition hover:bg-gray-100 disabled:opacity-40"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
