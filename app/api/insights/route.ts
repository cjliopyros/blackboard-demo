import { createClient } from '@/lib/supabase/server';
import { openai } from '@/lib/openai';
import { Message } from '@/types';

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return new Response('Unauthorized', { status: 401 });
  }

  const { sessionId } = await request.json();

  const { data: messages } = await supabase
    .from('messages')
    .select('*')
    .eq('session_id', sessionId)
    .order('created_at', { ascending: true })
    .limit(20)
    .returns<Message[]>();

  const conversationText =
    messages?.map((m) => `${m.role}: ${m.content}`).join('\n') ?? '';

  const completion = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      {
        role: 'system',
        content:
          'Analyze this tutoring conversation and extract structured insights. Return JSON only.',
      },
      { role: 'user', content: conversationText },
    ],
    response_format: {
      type: 'json_schema',
      json_schema: {
        name: 'session_insights',
        schema: {
          type: 'object',
          properties: {
            topics_covered: {
              type: 'array',
              items: { type: 'string' },
            },
            knowledge_gaps: {
              type: 'array',
              items: { type: 'string' },
            },
            suggested_next_steps: {
              type: 'array',
              items: { type: 'string' },
            },
          },
          required: [
            'topics_covered',
            'knowledge_gaps',
            'suggested_next_steps',
          ],
          additionalProperties: false,
        },
        strict: true,
      },
    },
  });

  const insights = JSON.parse(completion.choices[0].message.content!);

  const { data, error } = await supabase
    .from('session_insights')
    .upsert(
      {
        session_id: sessionId,
        topics: insights.topics_covered,
        gaps: insights.knowledge_gaps,
        next_steps: insights.suggested_next_steps,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'session_id' }
    )
    .select()
    .single();

  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }

  return Response.json(data);
}
