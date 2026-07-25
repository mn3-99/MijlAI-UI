/*
 * MijlAI UI — Visual AI Agent Workflow Builder
 * Copyright © 2026 Mhmod Nemr Alijla. All Rights Reserved.
 * Author:  Mhmod Nemr Alijla <contact@mhmodijla.com>
 * Site:    https://mhmodijla.com
 * License: Proprietary — see LICENSE.md
 * Fingerprint: mna-7f3a9c2e8b1d4f6a
 */

import { create } from 'zustand';
import type { ChatRequestPayload } from '@/lib/chat/protocol';
import type { ProviderInfo } from '@/lib/server/llm/types';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  reasoning?: string;
  createdAt: string;
  model?: string;
  attachments?: Array<{
    name: string;
    mimeType: string;
    kind: string;
  }>;
}

export interface Conversation {
  id: string;
  title: string;
  provider: string;
  model: string;
  updatedAt: string;
  _count?: { messages: number };
}

interface ChatState {
  conversations: Conversation[];
  activeConversationId: string | null;
  messages: ChatMessage[];
  providers: ProviderInfo[];
  provider: string;
  model: string;
  systemPrompt: string;
  temperature: number;
  sending: boolean;
  streaming: boolean;
  error: string | null;
  thinking: string;

  loadConversations: () => Promise<void>;
  openConversation: (id: string) => Promise<void>;
  newChat: () => void;
  deleteConversation: (id: string) => Promise<void>;
  renameConversation: (id: string, title: string) => Promise<void>;
  send: (message: string, files?: File[]) => Promise<void>;
  stopStreaming: () => void;
  setProviders: (providers: ProviderInfo[]) => void;
  setProvider: (provider: string) => void;
  setModel: (model: string) => void;
  setSystemPrompt: (prompt: string) => void;
  setTemperature: (temp: number) => void;
  fetchProviders: () => Promise<void>;
}

let abortController: AbortController | null = null;

export const useChatStore = create<ChatState>((set, get) => ({
  conversations: [],
  activeConversationId: null,
  messages: [],
  providers: [],
  provider: 'openai',
  model: 'gpt-4o-mini',
  systemPrompt: '',
  temperature: 0.7,
  sending: false,
  streaming: false,
  error: null,
  thinking: '',

  loadConversations: async () => {
    const res = await fetch('/api/conversations');
    if (res.ok) {
      const conversations = await res.json();
      set({ conversations });
    }
  },

  openConversation: async (id: string) => {
    const res = await fetch(`/api/conversations/${id}`);
    if (!res.ok) return;
    const conv = await res.json();
    set({
      activeConversationId: id,
      messages: conv.messages ?? [],
      provider: conv.provider,
      model: conv.model,
      error: null,
      thinking: '',
    });
  },

  newChat: () => {
    set({
      activeConversationId: null,
      messages: [],
      error: null,
      thinking: '',
    });
  },

  deleteConversation: async (id: string) => {
    await fetch(`/api/conversations/${id}`, { method: 'DELETE' });
    const state = get();
    if (state.activeConversationId === id) {
      set({ activeConversationId: null, messages: [] });
    }
    await state.loadConversations();
  },

  renameConversation: async (id: string, title: string) => {
    await fetch(`/api/conversations/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title }),
    });
    await get().loadConversations();
  },

  send: async (message: string, files?: File[]) => {
    const state = get();
    if (state.sending) return;

    const attachments: ChatRequestPayload['attachments'] = [];
    if (files) {
      for (const file of files) {
        const kind = file.type.startsWith('image/') ? 'image' : file.type === 'application/pdf' ? 'pdf' : 'text';
        const dataUrl = kind === 'image' ? await readFileAsDataUrl(file) : undefined;
        attachments.push({
          name: file.name,
          mimeType: file.type,
          size: file.size,
          kind,
          dataUrl,
        });
      }
    }

    const userMsg: ChatMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      content: message,
      createdAt: new Date().toISOString(),
      attachments: attachments.map((a) => ({ name: a.name, mimeType: a.mimeType, kind: a.kind })),
    };

    set({
      messages: [...state.messages, userMsg],
      sending: true,
      streaming: false,
      error: null,
      thinking: '',
    });

    abortController = new AbortController();

    const assistantId = crypto.randomUUID();
    const assistantMsg: ChatMessage = {
      id: assistantId,
      role: 'assistant',
      content: '',
      createdAt: new Date().toISOString(),
    };

    set((s) => ({ messages: [...s.messages, assistantMsg] }));

    try {
      const payload: ChatRequestPayload = {
        conversationId: state.activeConversationId ?? undefined,
        provider: state.provider,
        model: state.model,
        message,
        systemPrompt: state.systemPrompt || undefined,
        temperature: state.temperature,
        attachments: attachments.length ? attachments : undefined,
      };

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: abortController.signal,
      });

      if (!res.ok) {
        const err = await res.json();
        set({ sending: false, error: err.message });
        return;
      }

      const reader = res.body?.getReader();
      if (!reader) {
        set({ sending: false, error: 'No response body' });
        return;
      }

      const decoder = new TextDecoder();
      let buffer = '';

      set({ streaming: true });

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() ?? '';

        for (const line of lines) {
          if (!line.startsWith('data: ')) continue;
          const eventLine = line;
          const prevLine = lines[lines.indexOf(line) - 1];
          const eventType = prevLine?.startsWith('event: ') ? prevLine.slice(7) : 'delta';

          try {
            const data = JSON.parse(eventLine.slice(6));

            if (eventType === 'meta' && data.conversationId) {
              set({ activeConversationId: data.conversationId });
            } else if (eventType === 'delta' && data.text) {
              set((s) => ({
                messages: s.messages.map((m) =>
                  m.id === assistantId ? { ...m, content: m.content + data.text } : m,
                ),
              }));
            } else if (eventType === 'thinking' && data.text) {
              set((s) => ({
                thinking: s.thinking + data.text,
                messages: s.messages.map((m) =>
                  m.id === assistantId ? { ...m, reasoning: (m.reasoning ?? '') + data.text } : m,
                ),
              }));
            } else if (eventType === 'error') {
              set({ error: data.message });
            }
          } catch {
            // Skip unparseable lines
          }
        }
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        set((s) => ({
          messages: s.messages.map((m) =>
            m.id === assistantId && !m.content ? { ...m, content: '[Cancelled]' } : m,
          ),
        }));
      } else {
        set({ error: err instanceof Error ? err.message : 'Failed to send message' });
      }
    } finally {
      set({ sending: false, streaming: false });
      abortController = null;
      get().loadConversations();
    }
  },

  stopStreaming: () => {
    abortController?.abort();
  },

  setProviders: (providers) => set({ providers }),
  setProvider: (provider) => set({ provider }),
  setModel: (model) => set({ model }),
  setSystemPrompt: (prompt) => set({ systemPrompt: prompt }),
  setTemperature: (temp) => set({ temperature: temp }),

  fetchProviders: async () => {
    const res = await fetch('/api/chat/providers');
    if (res.ok) {
      const providers = await res.json();
      set({ providers });
      const configured = providers.find((p: ProviderInfo) => p.configured);
      if (configured) {
        set({ provider: configured.id, model: configured.models[0]?.id ?? '' });
      }
    }
  },
}));

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}