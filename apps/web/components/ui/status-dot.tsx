/*
 * MijlAI UI — Visual AI Agent Workflow Builder
 * Copyright © 2026 Mhmod Nemr Alijla. All Rights Reserved.
 * Author:  Mhmod Nemr Alijla <contact@mhmodijla.com>
 * Site:    https://mhmodijla.com
 * License: Proprietary — see LICENSE.md
 * Fingerprint: mna-7f3a9c2e8b1d4f6a
 */

import type { HTMLAttributes } from 'react';

import { cn } from '@/lib/utils';

const STATUS_STYLES = {
  idle: 'bg-ink-500',
  thinking: 'bg-state-thinking text-state-thinking animate-status-pulse',
  executing: 'bg-state-thinking text-state-thinking animate-status-pulse',
  attention: 'bg-state-attention text-state-attention animate-status-pulse',
  completed: 'bg-state-success text-state-success',
  failed: 'bg-state-failure text-state-failure',
} as const;

export type AgentStatus = keyof typeof STATUS_STYLES;

export interface StatusDotProps extends HTMLAttributes<HTMLSpanElement> {
  status: AgentStatus;
}

/**
 * Glowing agent-state indicator. Active states breathe via `status-pulse`;
 * terminal states hold a steady dot. 8px core, currentcolor halo.
 */
export function StatusDot({ status, className, ...props }: StatusDotProps) {
  return (
    <span
      role="status"
      aria-label={status}
      className={cn('inline-block h-2 w-2 shrink-0 rounded-full', STATUS_STYLES[status], className)}
      {...props}
    />
  );
}
