/*
 * MijlAI UI — Visual AI Agent Workflow Builder
 * Copyright © 2026 Mhmod Nemr Alijla. All Rights Reserved.
 * Author:  Mhmod Nemr Alijla <contact@mhmodijla.com>
 * Site:    https://mhmodijla.com
 * License: Proprietary — see LICENSE.md
 * Fingerprint: mna-7f3a9c2e8b1d4f6a
 */

'use client';

import { useState, useEffect } from 'react';
import { MessageSquarePlus, Search, Trash2, Pencil, Check, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useChatStore } from '@/stores/chat-store';

export function ChatSidebar() {
  const {
    conversations,
    activeConversationId,
    loadConversations,
    openConversation,
    newChat,
    deleteConversation,
    renameConversation,
  } = useChatStore();

  const [search, setSearch] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');

  useEffect(() => {
    loadConversations();
  }, [loadConversations]);

  const filtered = conversations.filter((c) =>
    c.title.toLowerCase().includes(search.toLowerCase()),
  );

  const handleRename = (id: string) => {
    if (editTitle.trim()) {
      renameConversation(id, editTitle.trim());
    }
    setEditingId(null);
  };

  return (
    <aside className="flex h-full w-64 shrink-0 flex-col border-r border-border bg-field-950">
      <div className="flex items-center justify-between px-3 py-3">
        <h2 className="text-sm font-semibold text-ink-200">Conversations</h2>
        <button
          type="button"
          onClick={newChat}
          className="flex h-7 w-7 items-center justify-center rounded-md text-ink-400 transition-colors hover:bg-field-800 hover:text-ink-100"
          aria-label="New chat"
        >
          <MessageSquarePlus className="h-4 w-4" />
        </button>
      </div>

      <div className="px-3 pb-2">
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search..."
            className="h-8 w-full rounded-md border border-input bg-field-900 pl-8 pr-2 text-xs text-ink-200 placeholder:text-ink-500 focus-visible:border-brand-500/60 focus-visible:outline-none"
          />
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-2">
        {filtered.map((conv) => (
          <div
            key={conv.id}
            className={cn(
              'group relative mb-0.5 flex items-center rounded-md transition-colors',
              conv.id === activeConversationId
                ? 'bg-brand-500/10 text-brand-300'
                : 'text-ink-300 hover:bg-field-800',
            )}
          >
            {editingId === conv.id ? (
              <div className="flex flex-1 items-center gap-1 px-2 py-1.5">
                <input
                  type="text"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleRename(conv.id);
                    if (e.key === 'Escape') setEditingId(null);
                  }}
                  autoFocus
                  className="h-6 flex-1 rounded border border-input bg-field-900 px-1.5 text-xs text-ink-100 focus-visible:border-brand-500/60 focus-visible:outline-none"
                />
                <button
                  type="button"
                  onClick={() => handleRename(conv.id)}
                  className="rounded p-0.5 text-state-success hover:bg-field-700"
                  aria-label="Save"
                >
                  <Check className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  onClick={() => setEditingId(null)}
                  className="rounded p-0.5 text-ink-400 hover:bg-field-700"
                  aria-label="Cancel"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => openConversation(conv.id)}
                  className="flex-1 truncate px-2 py-1.5 text-left text-xs"
                >
                  {conv.title}
                </button>
                <div className="hidden gap-0.5 pr-1 group-hover:flex">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(conv.id);
                      setEditTitle(conv.title);
                    }}
                    className="rounded p-0.5 text-ink-400 hover:text-ink-100"
                    aria-label="Rename"
                  >
                    <Pencil className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteConversation(conv.id)}
                    className="rounded p-0.5 text-ink-400 hover:text-state-failure"
                    aria-label="Delete"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              </>
            )}
          </div>
        ))}
        {filtered.length === 0 ? (
          <p className="px-2 py-4 text-center text-xs text-ink-500">
            {search ? 'No conversations found' : 'No conversations yet'}
          </p>
        ) : null}
      </nav>
    </aside>
  );
}