import { Message, SessionInsights } from '@/types';
import { ChatCompletionMessageParam } from 'openai/resources/chat/completions';

export const SYSTEM_PROMPT = `You are an AI academic coach helping a student understand their coursework.
Your job is to guide them toward understanding — not just give them answers.
Ask clarifying questions. Identify where their understanding is shaky.
Suggest concrete next steps. Be encouraging but honest.
Keep responses focused and digestible — no walls of text.`;

export function buildMessages(
  sessionContext: string | null,
  sessionSubject: string,
  messages: Message[],
  insights: SessionInsights | null
): ChatCompletionMessageParam[] {
  const systemParts = [SYSTEM_PROMPT];

  systemParts.push(`\nThe student is studying: ${sessionSubject}`);

  if (sessionContext) {
    systemParts.push(`\nTheir notes/context:\n${sessionContext}`);
  }

  if (insights && (insights.topics.length || insights.gaps.length || insights.next_steps.length)) {
    systemParts.push(
      `\nCurrent session state:` +
      `\n- Topics covered: ${insights.topics.join(', ') || 'none yet'}` +
      `\n- Knowledge gaps: ${insights.gaps.join(', ') || 'none identified'}` +
      `\n- Next steps: ${insights.next_steps.join(', ') || 'none yet'}`
    );
  }

  return [
    { role: 'system' as const, content: systemParts.join('\n') },
    ...messages.slice(-10).map((m) => ({
      role: m.role as 'user' | 'assistant',
      content: m.content,
    })),
  ];
}
