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

const STATE_RING: Record<AgentStatus, string> = {
  idle: 'border-border shadow-elev-1',
  thinking: 'border-state-thinking/50 shadow-glow-thinking',
  executing: 'border-state-thinking/50 shadow-glow-thinking',
  attention: 'border-state-attention/50 shadow-glow-ember',
  completed: 'border-state-success/40 shadow-glow-success',
  failed: 'border-state-failure/50 shadow-glow-failure',
};

export interface WorkflowNodeCardProps {
  icon: ReactNode;
  title: string;
  subtitle?: string;
  status: AgentStatus;
  /** Static node accent (defaults to ember); the glowing border follows `status`. */
  accent?: string;
  className?: string;
  children?: ReactNode;
}

/**
 * Canvas node surface: rounded elevated card with a left accent rail, a
 * status dot, and a state-driven glowing border. Phase 3 wraps this in a
 * React Flow node type; the visual contract is final here.
 */
export function WorkflowNodeCard({
  icon,
  title,
  subtitle,
  status,
  accent = 'bg-brand-500',
  className,
  children,
}: WorkflowNodeCardProps) {
  return (
    <section
      aria-label={`${title} — ${status}`}
      className={cn(
        'relative w-60 overflow-hidden rounded-xl border bg-card transition-[border-color,box-shadow] duration-300 ease-out',
        STATE_RING[status],
        className,
      )}
    >
      <span aria-hidden className={cn('absolute inset-y-0 left-0 w-[3px]', accent)} />
      <header className="flex items-center gap-2.5 px-3.5 pb-2 pt-3">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-border bg-field-800 text-ink-300">
          {icon}
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-sm font-medium leading-tight text-ink-100">{title}</h3>
          {subtitle ? <p className="truncate text-xs text-ink-400">{subtitle}</p> : null}
        </div>
        <StatusDot status={status} />
      </header>
      {children ? (
        <div className="border-t border-border/60 px-3.5 py-2.5 text-xs leading-relaxed text-ink-300">
          {children}
        </div>
      ) : null}
    </section>
  );
}
