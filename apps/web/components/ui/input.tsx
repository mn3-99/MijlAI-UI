/*
 * MijlAI UI — Visual AI Agent Workflow Builder
 * Copyright © 2026 Mhmod Nemr Alijla. All Rights Reserved.
 * Author:  Mhmod Nemr Alijla <contact@mhmodijla.com>
 * Site:    https://mhmodijla.com
 * License: Proprietary — see LICENSE.md
 * Fingerprint: mna-7f3a9c2e8b1d4f6a
 */

import type { InputHTMLAttributes } from 'react';

import { cn } from '@/lib/utils';

export type InputProps = InputHTMLAttributes<HTMLInputElement>;

/** Ember Field input — 44px target, ember focus ring, quiet placeholder. */
export function Input({ className, ...props }: InputProps) {
  return (
    <input
      className={cn(
        'flex h-11 w-full rounded-md border border-input bg-field-900 px-3.5 text-sm text-ink-100',
        'placeholder:text-ink-500',
        'transition-[border-color,box-shadow] duration-200 ease-out',
        'hover:border-ink-500/50 focus-visible:outline-none',
        'focus-visible:border-brand-500/60 focus-visible:ring-2 focus-visible:ring-brand-500/25',
        'disabled:cursor-not-allowed disabled:opacity-45',
        className,
      )}
      {...props}
    />
  );
}
