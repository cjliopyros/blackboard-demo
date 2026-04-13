'use client';

import { useState } from 'react';
import { Message, SessionInsights } from '@/types';
import ChatWindow from './ChatWindow';
import InsightsPanel from './InsightsPanel';

export default function SessionView({
  sessionId,
  userId,
  initialMessages,
  initialInsights,
}: {
  sessionId: string;
  userId: string;
  initialMessages: Message[];
  initialInsights: SessionInsights | null;
}) {
  const [insights, setInsights] = useState<SessionInsights | null>(
    initialInsights
  );

  return (
    <div className="flex min-h-0 flex-1 overflow-hidden">
      <div className="flex min-h-0 flex-1 flex-col">
        <ChatWindow
          sessionId={sessionId}
          userId={userId}
          initialMessages={initialMessages}
          onInsightsUpdate={setInsights}
        />
      </div>
      <div className="w-72 shrink-0 overflow-y-auto border-l border-gray-200 bg-white">
        <div className="border-b border-gray-200 px-4 py-3">
          <h2 className="text-sm font-semibold text-gray-900">Insights</h2>
        </div>
        <InsightsPanel insights={insights} />
      </div>
    </div>
  );
}
