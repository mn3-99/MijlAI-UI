/*
 * MijlAI UI — Visual AI Agent Workflow Builder
 * Copyright © 2026 Mhmod Nemr Alijla. All Rights Reserved.
 * Author:  Mhmod Nemr Alijla <contact@mhmodijla.com>
 * Site:    https://mhmodijla.com
 * License: Proprietary — see LICENSE.md
 * Fingerprint: mna-7f3a9c2e8b1d4f6a
 */

import type { ReactNode } from 'react';

import { StatusDot, type AgentStatus } from '@/components/ui/status-dot';
import { cn } from '@/lib/utils';

export interface MessageBubbleProps {
  role: 'user' | 'agent';
  children: ReactNode;
  /** Agent-only: drives the leading status dot. */
  status?: AgentStatus;
  /** Agent-only: appends the streaming caret while tokens arrive. */
  streaming?: boolean;
}

/**
 * Conversational bubble. User messages are ember-tinted, right-aligned, and
 * quiet; agent messages are elevated field cards with a glowing state dot
 * and an optional streaming caret.
 */
export function MessageBubble({ role, children, status, streaming = false }: MessageBubbleProps) {
  if (role === 'user') {
    return (
      <div className="flex justify-end animate-fade-in">
        <div className="max-w-[78%] rounded-2xl rounded-br-md border border-brand-500/20 bg-brand-500/[0.08] px-4 py-2.5 text-[15px] leading-relaxed text-ink-100">
          {children}
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-start gap-3 animate-fade-in">
      {status ? (
        <span className="mt-2.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-border bg-field-800 shadow-elev-1">
          <StatusDot status={status} />
        </span>
      ) : null}
      <div
        className={cn(
          'max-w-[82%] rounded-2xl rounded-tl-md border border-border bg-card px-4 py-3 shadow-elev-1',
          'text-[15px] leading-[1.7] text-ink-200',
          streaming && 'stream-caret',
        )}
      >
        {children}
      </div>
    </div>
  );
}
