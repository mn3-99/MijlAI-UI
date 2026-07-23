/*
 * MijlAI UI — Visual AI Agent Workflow Builder
 * Copyright © 2026 Mhmod Nemr Alijla. All Rights Reserved.
 * Author:  Mhmod Nemr Alijla <contact@mhmodijla.com>
 * Site:    https://mhmodijla.com
 * License: Proprietary — see LICENSE.md
 * Fingerprint: mna-7f3a9c2e8b1d4f6a
 */

import { cva, type VariantProps } from 'class-variance-authority';
import type { HTMLAttributes, ReactNode } from 'react';

import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium',
  {
    variants: {
      variant: {
        ember: 'border-brand-500/30 bg-brand-500/10 text-brand-300',
        thinking: 'border-state-thinking/30 bg-state-thinking/10 text-state-thinking',
        attention: 'border-state-attention/30 bg-state-attention/10 text-state-attention',
        success: 'border-state-success/30 bg-state-success/10 text-state-success',
        failure: 'border-state-failure/30 bg-state-failure/10 text-state-failure',
        neutral: 'border-border bg-field-800 text-ink-300',
      },
    },
    defaultVariants: { variant: 'neutral' },
  },
);

export interface BadgeProps
  extends HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {
  children: ReactNode;
}

/** Pill badge — tinted surface + state hue at low alpha, never solid fills. */
export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
