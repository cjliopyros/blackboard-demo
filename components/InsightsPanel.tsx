'use client';

import { SessionInsights } from '@/types';

export default function InsightsPanel({
  insights,
}: {
  insights: SessionInsights | null;
}) {
  const hasData =
    insights &&
    (insights.topics.length > 0 ||
      insights.gaps.length > 0 ||
      insights.next_steps.length > 0);

  if (!hasData) {
    return (
      <div className="flex h-full items-center justify-center p-4">
        <p className="text-center text-sm text-gray-500">
          Start chatting to see insights here.
        </p>
      </div>
    );
  }

  const sections = [
    { title: 'Topics Covered', items: insights!.topics, color: 'text-emerald-600' },
    { title: 'Knowledge Gaps', items: insights!.gaps, color: 'text-amber-600' },
    { title: 'Next Steps', items: insights!.next_steps, color: 'text-blue-600' },
  ];

  return (
    <div className="space-y-6 p-4">
      {sections.map((section) => (
        <div key={section.title}>
          <h3 className={`mb-2 text-xs font-semibold uppercase tracking-wider ${section.color}`}>
            {section.title}
          </h3>
          {section.items.length > 0 ? (
            <ul className="space-y-1.5">
              {section.items.map((item, i) => (
                <li key={i} className="text-sm text-gray-700">
                  <span className="mr-2 text-gray-400">&bull;</span>
                  {item}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-gray-400">None yet</p>
          )}
        </div>
      ))}
    </div>
  );
}
