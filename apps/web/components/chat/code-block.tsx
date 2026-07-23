/*
 * MijlAI UI — Visual AI Agent Workflow Builder
 * Copyright © 2026 Mhmod Nemr Alijla. All Rights Reserved.
 * Author:  Mhmod Nemr Alijla <contact@mhmodijla.com>
 * Site:    https://mhmodijla.com
 * License: Proprietary — see LICENSE.md
 * Fingerprint: mna-7f3a9c2e8b1d4f6a
 */

'use client';

import { Check, Copy } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

export interface CodeBlockProps {
  code: string;
  language?: string;
}

/**
 * Fenced code surface with one-tap copy. Clipboard failures (permissions,
 * non-secure context) surface an inline "failed" state instead of throwing.
 */
export function CodeBlock({ code, language = 'text' }: CodeBlockProps) {
  const [copied, setCopied] = useState<'idle' | 'done' | 'failed'>('idle');
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  const copy = async (): Promise<void> => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied('done');
    } catch {
      setCopied('failed');
    }
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied('idle'), 2000);
  };

  return (
    <figure className="group/code relative my-3 overflow-hidden rounded-lg border border-border bg-field-950 shadow-elev-1">
      <figcaption className="flex items-center justify-between border-b border-border px-3.5 py-1.5">
        <span className="font-mono text-[11px] uppercase tracking-widest text-ink-500">
          {language}
        </span>
        <button
          type="button"
          onClick={() => void copy()}
          aria-label="Copy code"
          className="flex h-7 items-center gap-1.5 rounded-md px-2 text-xs text-ink-400 transition-colors duration-200 hover:bg-field-800 hover:text-ink-100"
        >
          {copied === 'done' ? (
            <>
              <Check className="h-3.5 w-3.5 text-state-success" aria-hidden />
              <span className="text-state-success">Copied</span>
            </>
          ) : copied === 'failed' ? (
            <>
              <Copy className="h-3.5 w-3.5 text-state-failure" aria-hidden />
              <span className="text-state-failure">Copy failed</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" aria-hidden />
              <span>Copy</span>
            </>
          )}
        </button>
      </figcaption>
      <pre className="overflow-x-auto p-4 font-mono text-[13px] leading-relaxed text-ink-200">
        <code>{code}</code>
      </pre>
    </figure>
  );
}
