/*
 * MijlAI UI — Visual AI Agent Workflow Builder
 * Copyright © 2026 Mhmod Nemr Alijla. All Rights Reserved.
 * Author:  Mhmod Nemr Alijla <contact@mhmodijla.com>
 * Site:    https://mhmodijla.com
 * License: Proprietary — see LICENSE.md
 * Fingerprint: mna-7f3a9c2e8b1d4f6a
 */

import { cn } from '@/lib/utils';

export interface TypingIndicatorProps {
  label?: string;
  className?: string;
}

/**
 * Three-dot "agent is thinking" indicator. Dots stagger via animation-delay;
 * motion is disabled automatically by the global reduced-motion base layer.
 */
export function TypingIndicator({ label = 'Thinking', className }: TypingIndicatorProps) {
  return (
    <div
      role="status"
      aria-label={label}
      className={cn('inline-flex items-center gap-1.5 px-1 py-2', className)}
    >
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          aria-hidden
          className="h-1.5 w-1.5 rounded-full bg-state-thinking animate-status-pulse"
          style={{ animationDelay: `${i * 0.22}s` }}
        />
      ))}
      <span className="sr-only">{label}</span>
    </div>
  );
}
