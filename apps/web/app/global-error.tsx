/*
 * MijlAI UI — Visual AI Agent Workflow Builder
 * Copyright © 2026 Mhmod Nemr Alijla. All Rights Reserved.
 * Author:  Mhmod Nemr Alijla <contact@mhmodijla.com>
 * Site:    https://mhmodijla.com
 * License: Proprietary — see LICENSE.md
 * Fingerprint: mna-7f3a9c2e8b1d4f6a
 */

'use client';

import { useEffect } from 'react';

/**
 * Root-layout error boundary. App Router requires this file to catch errors
 * thrown by the root layout itself — app/error.tsx only covers children.
 * Without it, Next falls back to the legacy Pages Router /_error, which is
 * what produced the `<Html> … pages/_document` build crash. It must render
 * its own <html>/<body> because it replaces the root layout when it fires.
 */
export default function GlobalError({ error, reset }: { error: Error; reset: () => void }) {
  useEffect(() => {
    console.error('[mijlai] global error:', error);
  }, [error]);

  return (
    <html lang="en" className="dark">
      <body className="bg-background font-sans text-foreground antialiased">
        <main className="flex min-h-screen flex-col items-center justify-center gap-6 px-6 text-center">
          {/* eslint-disable-next-line @next/next/no-img-element -- global-error must stay dependency-free */}
          <img src="/brand/logo.svg" alt="MijlAI UI logo" className="h-10 w-10" />
          <div>
            <p className="font-mono text-sm text-state-failure">500</p>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight text-ink-100">
              Something broke on our side
            </h1>
            <p className="mx-auto mt-2 max-w-md text-sm text-ink-300">
              {error.message || 'An unexpected error occurred.'}
            </p>
          </div>
          <button
            type="button"
            onClick={reset}
            className="inline-flex h-10 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-all duration-200 hover:bg-brand-400 hover:shadow-glow-ember active:scale-[0.97]"
          >
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}
