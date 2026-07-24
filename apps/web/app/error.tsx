/*
 * MijlAI UI — Visual AI Agent Workflow Builder
 * Copyright © 2026 Mhmod Nemr Alijla. All Rights Reserved.
 * Author:  Mhmod Nemr Alijla <contact@mhmodijla.com>
 * Site:    https://mhmodijla.com
 * License: Proprietary — see LICENSE.md
 * Fingerprint: mna-7f3a9c2e8b1d4f6a
 */

'use client';

import Link from 'next/link';
import { useEffect } from 'react';

const FINGERPRINT = 'mna-7f3a9c2e8b1d4f6a';

/** Route-level error boundary with a real recovery action. */
export default function ErrorPage({ error, reset }: { error: Error; reset: () => void }) {
  useEffect(() => {
    console.error('[mijlai] route error:', {
      fingerprint: FINGERPRINT,
      digest: (error as Error & { digest?: string }).digest,
      error,
    });
  }, [error]);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 px-6 text-center">
      {/* eslint-disable-next-line @next/next/no-img-element -- keep the error boundary free of next/image */}
      <img src="/brand/logo.svg" alt="MijlAI UI logo" className="h-10 w-10" />
      <div>
        <p className="font-mono text-sm text-state-failure">500</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-ink-100">
          Something broke on our side
        </h1>
        <p className="mx-auto mt-2 max-w-md text-sm text-ink-300">
          {process.env.NODE_ENV !== 'production'
            ? error.message || 'An unexpected error occurred while rendering this page.'
            : 'An unexpected error occurred. The details have been logged for our team.'}
        </p>
        {(error as Error & { digest?: string }).digest ? (
          <p className="mx-auto mt-1 max-w-md font-mono text-xs text-ink-300">
            Reference: {(error as Error & { digest?: string }).digest}
          </p>
        ) : null}
      </div>
      <div className="flex gap-3">
        <button
          type="button"
          onClick={reset}
          className="inline-flex h-10 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-all duration-200 hover:bg-brand-400 hover:shadow-glow-ember active:scale-[0.97]"
        >
          Try again
        </button>
        <Link
          href="/"
          className="inline-flex h-10 items-center rounded-md border border-border bg-field-800 px-4 text-sm font-medium text-ink-100 transition-all duration-200 hover:bg-field-700"
        >
          Back to home
        </Link>
      </div>
    </main>
  );
}
