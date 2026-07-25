/*
 * MijlAI UI — Visual AI Agent Workflow Builder
 * Copyright © 2026 Mhmod Nemr Alijla. All Rights Reserved.
 * Author:  Mhmod Nemr Alijla <contact@mhmodijla.com>
 * Site:    https://mhmodijla.com
 * License: Proprietary — see LICENSE.md
 * Fingerprint: mna-7f3a9c2e8b1d4f6a
 */

'use client';

import { useEffect, useRef, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { LogOut, PanelRightClose, PanelRightOpen, Settings } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { signOut } from 'next-auth/react';

import { useChatStore } from '@/stores/chat-store';
import { ChatSidebar } from '@/components/chat/chat-sidebar';
import { Composer } from '@/components/chat/composer';
import { ModelPicker } from '@/components/chat/model-picker';
import { MessageBubble } from '@/components/chat/message-bubble';
import { TypingIndicator } from '@/components/chat/typing-indicator';
import { ThinkingBlock } from '@/components/chat/thinking-block';
import { Markdown } from '@/components/chat/markdown';

export default function ChatPage() {
  const { data: _session, status } = useSession();
  const router = useRouter();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [input, setInput] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [showSettings, setShowSettings] = useState(false);

  const {
    messages,
    sending,
    streaming,
    thinking,
    error,
    send,
    stopStreaming,
    systemPrompt,
    setSystemPrompt,
    temperature,
    setTemperature,
    fetchProviders,
  } = useChatStore();

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/signin');
    }
  }, [status, router]);

  useEffect(() => {
    fetchProviders();
  }, [fetchProviders]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, thinking]);

  const handleSend = () => {
    const trimmed = input.trim();
    if (!trimmed || sending) return;
    send(trimmed, files.length ? files : undefined);
    setInput('');
    setFiles([]);
  };

  if (status === 'loading') {
    return (
      <main className="flex h-screen items-center justify-center bg-field-950">
        <div className="h-8 w-8 animate-pulse rounded-full bg-field-700" />
      </main>
    );
  }

  return (
    <main className="flex h-screen flex-col bg-field-950">
      <header className="flex h-12 shrink-0 items-center justify-between border-b border-border px-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="flex h-7 w-7 items-center justify-center rounded-md text-ink-400 hover:bg-field-800 hover:text-ink-100"
            aria-label={sidebarOpen ? 'Close sidebar' : 'Open sidebar'}
          >
            {sidebarOpen ? (
              <PanelRightClose className="h-4 w-4" />
            ) : (
              <PanelRightOpen className="h-4 w-4" />
            )}
          </button>
          <Link href="/" className="flex items-center gap-2">
            <Image src="/brand/logo.svg" alt="" width={18} height={18} className="h-[18px] w-[18px]" />
            <span className="text-sm font-semibold text-ink-200">MijlAI UI</span>
          </Link>
        </div>

        <div className="flex items-center gap-2">
          <ModelPicker />

          <button
            type="button"
            onClick={() => setShowSettings(!showSettings)}
            className="flex h-7 w-7 items-center justify-center rounded-md text-ink-400 hover:bg-field-800 hover:text-ink-100"
            aria-label="Settings"
          >
            <Settings className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => signOut({ callbackUrl: '/' })}
            className="flex h-7 w-7 items-center justify-center rounded-md text-ink-400 hover:bg-field-800 hover:text-ink-100"
            aria-label="Sign out"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </header>

      {showSettings ? (
        <div className="border-b border-border bg-field-900 px-4 py-3">
          <div className="mx-auto flex max-w-3xl flex-wrap items-center gap-4">
            <label className="flex items-center gap-2 text-xs text-ink-300">
              System prompt
              <input
                type="text"
                value={systemPrompt}
                onChange={(e) => setSystemPrompt(e.target.value)}
                placeholder="You are a helpful assistant..."
                className="h-8 w-64 rounded-md border border-input bg-field-800 px-2 text-xs text-ink-200 placeholder:text-ink-500 focus-visible:border-brand-500/60 focus-visible:outline-none"
              />
            </label>
            <label className="flex items-center gap-2 text-xs text-ink-300">
              Temperature
              <input
                type="range"
                min="0"
                max="2"
                step="0.1"
                value={temperature}
                onChange={(e) => setTemperature(parseFloat(e.target.value))}
                className="h-6 w-24"
              />
              <span className="w-6 text-center tabular-nums">{temperature.toFixed(1)}</span>
            </label>
          </div>
        </div>
      ) : null}

      <div className="flex flex-1 overflow-hidden">
        {sidebarOpen ? <ChatSidebar /> : null}

        <section className="flex flex-1 flex-col">
          <div className="flex-1 overflow-y-auto">
            <div className="mx-auto max-w-3xl space-y-4 px-4 py-6">
              {messages.length === 0 ? (
                <div className="flex flex-col items-center justify-center gap-3 py-20 text-center">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-border bg-field-800">
                    <Image
                      src="/brand/logo.svg"
                      alt="MijlAI UI"
                      width={28}
                      height={28}
                      className="h-7 w-7"
                    />
                  </div>
                  <h2 className="text-lg font-semibold text-ink-100">
                    MijlAI UI Chat
                  </h2>
                  <p className="max-w-sm text-sm text-ink-300">
                    Select a model above and start a conversation. Your agent workflows begin here.
                  </p>
                </div>
              ) : (
                messages.map((msg) => (
                  <div key={msg.id}>
                    {msg.role === 'user' ? (
                      <MessageBubble role="user">{msg.content}</MessageBubble>
                    ) : (
                      <MessageBubble
                        role="agent"
                        status={sending && msg.id === messages[messages.length - 1]?.id ? 'thinking' : 'completed'}
                        streaming={streaming && msg.id === messages[messages.length - 1]?.id}
                      >
                        {msg.reasoning ? (
                          <ThinkingBlock
                            content={msg.reasoning}
                            streaming={streaming && msg.id === messages[messages.length - 1]?.id}
                          />
                        ) : null}
                        {msg.content ? (
                          <Markdown>{msg.content}</Markdown>
                        ) : streaming && msg.id === messages[messages.length - 1]?.id ? (
                          <TypingIndicator />
                        ) : null}
                      </MessageBubble>
                    )}
                  </div>
                ))
              )}

              {thinking && !messages.some((m) => m.role === 'assistant' && m.reasoning) ? (
                <div className="flex items-start gap-3">
                  <span className="mt-2 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-border bg-field-800">
                    <span className="h-2 w-2 rounded-full bg-state-thinking animate-status-pulse" />
                  </span>
                  <div className="max-w-[82%] rounded-2xl rounded-tl-md border border-border bg-card px-4 py-3 shadow-elev-1">
                    <ThinkingBlock content={thinking} streaming />
                  </div>
                </div>
              ) : null}

              {error ? (
                <div className="rounded-lg border border-state-failure/30 bg-state-failure/10 p-3 text-sm text-state-failure">
                  {error}
                </div>
              ) : null}

              <div ref={messagesEndRef} />
            </div>
          </div>

          <Composer
            value={input}
            onChange={setInput}
            onSend={handleSend}
            onStop={stopStreaming}
            sending={sending}
            streaming={streaming}
            files={files}
            onFilesChange={setFiles}
          />
        </section>
      </div>
    </main>
  );
}