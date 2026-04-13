'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { logAction } from '@/lib/audit';
import { Message, SessionInsights } from '@/types';
import MessageBubble from './MessageBubble';
import TypingIndicator from './TypingIndicator';
import ChatInput from './ChatInput';

const CHARS_PER_TICK = 3;
const TICK_MS = 20;

export default function ChatWindow({
  sessionId,
  userId,
  initialMessages,
  onInsightsUpdate,
}: {
  sessionId: string;
  userId: string;
  initialMessages: Message[];
  onInsightsUpdate: (insights: SessionInsights) => void;
}) {
  const [messages, setMessages] = useState<Pick<Message, 'role' | 'content'>[]>(
    initialMessages
  );
  const [isStreaming, setIsStreaming] = useState(false);
  const [isWaiting, setIsWaiting] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Buffer system: raw chunks accumulate here, a timer drains them smoothly
  const bufferRef = useRef('');
  const displayedRef = useRef('');
  const tickRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const streamDoneRef = useRef(false);

  const scrollToBottom = useCallback(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  // Flush any remaining buffer content to state
  const flushBuffer = useCallback(() => {
    if (bufferRef.current.length > displayedRef.current.length) {
      displayedRef.current = bufferRef.current;
      setMessages((prev) => {
        const updated = [...prev];
        updated[updated.length - 1] = {
          role: 'assistant',
          content: displayedRef.current,
        };
        return updated;
      });
    }
  }, []);

  const startTicking = useCallback(() => {
    if (tickRef.current) return;
    tickRef.current = setInterval(() => {
      const buffer = bufferRef.current;
      const displayed = displayedRef.current;

      if (displayed.length < buffer.length) {
        const nextLen = Math.min(
          displayed.length + CHARS_PER_TICK,
          buffer.length
        );
        displayedRef.current = buffer.slice(0, nextLen);
        setMessages((prev) => {
          const updated = [...prev];
          updated[updated.length - 1] = {
            role: 'assistant',
            content: displayedRef.current,
          };
          return updated;
        });
      } else if (streamDoneRef.current) {
        // Stream finished and buffer fully drained
        if (tickRef.current) {
          clearInterval(tickRef.current);
          tickRef.current = null;
        }
      }
    }, TICK_MS);
  }, []);

  const stopTicking = useCallback(() => {
    if (tickRef.current) {
      clearInterval(tickRef.current);
      tickRef.current = null;
    }
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => stopTicking();
  }, [stopTicking]);

  const handleSend = async (content: string) => {
    const supabase = createClient();

    // Optimistic UI: show user message immediately
    setMessages((prev) => [...prev, { role: 'user', content }]);

    // Persist user message
    await supabase.from('messages').insert({
      session_id: sessionId,
      role: 'user',
      content,
    });

    // Fire-and-forget audit log
    logAction(supabase, userId, 'message_sent', sessionId, { message_length: content.length });

    // Reset buffer state
    bufferRef.current = '';
    displayedRef.current = '';
    streamDoneRef.current = false;

    // Show waiting indicator
    setIsStreaming(true);
    setIsWaiting(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId }),
      });

      if (!response.ok || !response.body) {
        throw new Error('Stream failed');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let firstChunk = true;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const text = decoder.decode(value, { stream: true });
        bufferRef.current += text;

        if (firstChunk) {
          firstChunk = false;
          setIsWaiting(false);
          // Add empty assistant message and start the rendering timer
          setMessages((prev) => [...prev, { role: 'assistant', content: '' }]);
          startTicking();
        }
      }

      // Mark stream as done — the tick interval will flush remaining buffer
      streamDoneRef.current = true;

      // Wait for buffer to fully drain before persisting
      await new Promise<void>((resolve) => {
        const check = setInterval(() => {
          if (displayedRef.current.length >= bufferRef.current.length) {
            clearInterval(check);
            resolve();
          }
        }, TICK_MS);
      });

      // Final flush to ensure everything is displayed
      flushBuffer();

      const fullResponse = bufferRef.current;

      // Persist assistant message
      await supabase.from('messages').insert({
        session_id: sessionId,
        role: 'assistant',
        content: fullResponse,
      });

      // Update session timestamp
      supabase
        .from('sessions')
        .update({ updated_at: new Date().toISOString() })
        .eq('id', sessionId);

      // Extract insights (non-blocking from user perspective)
      fetch('/api/insights', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId }),
      })
        .then((res) => res.json())
        .then((data) => {
          if (data) onInsightsUpdate(data);
        })
        .catch(() => {});
    } catch {
      setIsWaiting(false);
      stopTicking();
      flushBuffer();
      setMessages((prev) => {
        // If we never added an assistant message, add one
        const last = prev[prev.length - 1];
        if (last?.role === 'assistant') {
          const updated = [...prev];
          updated[updated.length - 1] = {
            role: 'assistant',
            content: 'Sorry, something went wrong. Please try again.',
          };
          return updated;
        }
        return [
          ...prev,
          {
            role: 'assistant',
            content: 'Sorry, something went wrong. Please try again.',
          },
        ];
      });
    } finally {
      setIsStreaming(false);
    }
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col bg-white">
      <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto p-4">
        <div className="mx-auto max-w-2xl space-y-4">
          {messages.length === 0 && !isWaiting ? (
            <div className="flex h-full items-center justify-center py-20">
              <p className="text-gray-500">
                Send a message to start your coaching session.
              </p>
            </div>
          ) : (
            <>
              {messages.map((msg, i) => (
                <MessageBubble key={i} message={msg} />
              ))}
              {isWaiting && <TypingIndicator />}
            </>
          )}
        </div>
      </div>
      <ChatInput onSend={handleSend} disabled={isStreaming} />
    </div>
  );
}
