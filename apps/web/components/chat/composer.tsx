/*
 * MijlAI UI — Visual AI Agent Workflow Builder
 * Copyright © 2026 Mhmod Nemr Alijla. All Rights Reserved.
 * Author:  Mhmod Nemr Alijla <contact@mhmodijla.com>
 * Site:    https://mhmodijla.com
 * License: Proprietary — see LICENSE.md
 * Fingerprint: mna-7f3a9c2e8b1d4f6a
 */

'use client';

import { useRef, useEffect } from 'react';
import type { KeyboardEvent } from 'react';
import { Loader2, Send, Square, Paperclip, X } from 'lucide-react';

export interface ComposerProps {
  value: string;
  onChange: (value: string) => void;
  onSend: () => void;
  onStop: () => void;
  sending: boolean;
  streaming: boolean;
  files: File[];
  onFilesChange: (files: File[]) => void;
}

export function Composer({
  value,
  onChange,
  onSend,
  onStop,
  sending,
  streaming,
  files,
  onFilesChange,
}: ComposerProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`;
    }
  }, [value]);

  useEffect(() => {
    if (!sending && !streaming) {
      textareaRef.current?.focus();
    }
  }, [sending, streaming]);

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (value.trim() && !sending) onSend();
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files ?? []);
    onFilesChange([...files, ...selected]);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removeFile = (index: number) => {
    onFilesChange(files.filter((_, i) => i !== index));
  };

  return (
    <div className="border-t border-border bg-field-950/80 backdrop-blur-sm">
      <div className="mx-auto max-w-3xl px-4 py-3">
        {files.length > 0 ? (
          <div className="mb-2 flex flex-wrap gap-2">
            {files.map((file, i) => (
              <span
                key={i}
                className="inline-flex items-center gap-1.5 rounded-md border border-border bg-field-800 px-2 py-1 text-xs text-ink-200"
              >
                <Paperclip className="h-3 w-3 text-ink-400" />
                {file.name}
                <button
                  type="button"
                  onClick={() => removeFile(i)}
                  className="ml-1 rounded p-0.5 text-ink-400 hover:bg-field-700 hover:text-ink-100"
                  aria-label={`Remove ${file.name}`}
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>
        ) : null}

        <div className="flex items-end gap-2">
          <textarea
            ref={textareaRef}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Send a message..."
            rows={1}
            disabled={sending}
            className="flex-1 resize-none rounded-lg border border-input bg-field-900 px-3.5 py-2.5 text-sm text-ink-100 placeholder:text-ink-500 focus-visible:border-brand-500/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/25 disabled:opacity-50"
          />

          <input
            ref={fileInputRef}
            type="file"
            onChange={handleFileSelect}
            multiple
            accept="image/*,.pdf,.txt,.md,.json,.csv"
            className="hidden"
            aria-label="Attach files"
          />

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={sending}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-border bg-field-800 text-ink-300 transition-colors hover:bg-field-700 hover:text-ink-100 disabled:opacity-50"
            aria-label="Attach files"
          >
            <Paperclip className="h-4 w-4" />
          </button>

          {streaming ? (
            <button
              type="button"
              onClick={onStop}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-state-failure/20 text-state-failure transition-colors hover:bg-state-failure/30"
              aria-label="Stop generating"
            >
              <Square className="h-4 w-4" fill="currentColor" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onSend}
              disabled={!value.trim() || sending}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-[0_1px_2px_rgb(0_0_0/0.4)] transition-all duration-200 hover:bg-brand-400 hover:shadow-glow-ember disabled:pointer-events-none disabled:opacity-45"
              aria-label="Send message"
            >
              {sending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}