import { createClient } from '@/lib/supabase/server';
import { openai } from '@/lib/openai';
import { buildMessages } from '@/lib/prompts';
import { Message, SessionInsights } from '@/types';

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return new Response('Unauthorized', { status: 401 });
  }

  const { sessionId } = await request.json();

  const [sessionRes, messagesRes, insightsRes] = await Promise.all([
    supabase.from('sessions').select('*').eq('id', sessionId).single(),
    supabase
      .from('messages')
      .select('*')
      .eq('session_id', sessionId)
      .order('created_at', { ascending: true })
      .returns<Message[]>(),
    supabase
      .from('session_insights')
      .select('*')
      .eq('session_id', sessionId)
      .maybeSingle<SessionInsights>(),
  ]);

  const session = sessionRes.data;
  if (!session) {
    return new Response('Session not found', { status: 404 });
  }

  const messages = messagesRes.data ?? [];
  const insights = insightsRes.data;

  const chatMessages = buildMessages(
    session.context,
    session.subject,
    messages,
    insights
  );

  const completion = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: chatMessages,
    stream: true,
  });

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      for await (const chunk of completion) {
        const text = chunk.choices[0]?.delta?.content ?? '';
        if (text) {
          controller.enqueue(encoder.encode(text));
        }
      }
      controller.close();
    },
  });

  return new Response(stream, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
