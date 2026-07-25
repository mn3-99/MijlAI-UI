/*
 * MijlAI UI — Visual AI Agent Workflow Builder
 * Copyright © 2026 Mhmod Nemr Alijla. All Rights Reserved.
 * Author:  Mhmod Nemr Alijla <contact@mhmodijla.com>
 * Site:    https://mhmodijla.com
 * License: Proprietary — see LICENSE.md
 * Fingerprint: mna-7f3a9c2e8b1d4f6a
 */

'use client';

import { ChevronDown, ChevronUp, BrainCircuit } from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/utils';

export interface ThinkingBlockProps {
  content: string;
  streaming?: boolean;
}

export function ThinkingBlock({ content, streaming }: ThinkingBlockProps) {
  const [open, setOpen] = useState(true);

  if (!content && !streaming) return null;

  return (
    <details open={open} onToggle={(e) => setOpen((e.target as HTMLDetailsElement).open)} className="my-2">
      <summary className="flex cursor-pointer items-center gap-1.5 text-xs text-ink-400 hover:text-ink-200">
        <BrainCircuit className="h-3.5 w-3.5 text-state-thinking" />
        <span>{streaming ? 'Thinking...' : 'Thinking'}</span>
        {open ? (
          <ChevronUp className="ml-auto h-3 w-3" />
        ) : (
          <ChevronDown className="ml-auto h-3 w-3" />
        )}
      </summary>
      <pre
        className={cn(
          'mt-1.5 overflow-x-auto rounded-lg border border-border bg-field-950 p-3 font-mono text-xs leading-relaxed text-ink-300',
          streaming && 'stream-caret',
        )}
      >
        {content || (streaming ? '' : 'No reasoning recorded')}
      </pre>
    </details>
  );
}