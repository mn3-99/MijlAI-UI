/*
 * MijlAI UI — Visual AI Agent Workflow Builder
 * Copyright © 2026 Mhmod Nemr Alijla. All Rights Reserved.
 * Author:  Mhmod Nemr Alijla <contact@mhmodijla.com>
 * Site:    https://mhmodijla.com
 * License: Proprietary — see LICENSE.md
 * Fingerprint: mna-7f3a9c2e8b1d4f6a
 */

import Link from 'next/link';

/** App Router 404 — also fixes the default-404 prerender crash on Next 15.5. */
export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 px-6 text-center">
      {/* eslint-disable-next-line @next/next/no-img-element -- the image optimizer cannot run during static prerender of /404 */}
      <img src="/brand/logo.svg" alt="MijlAI UI logo" className="h-10 w-10" />
      <div>
        <p className="font-mono text-sm text-brand-400">404</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-ink-100">
          This page drifted off the canvas
        </h1>
        <p className="mt-2 text-sm text-ink-300">
          The route you asked for does not exist or was moved.
        </p>
      </div>
      <div className="flex gap-3">
        <Link
          href="/"
          className="inline-flex h-10 items-center rounded-md border border-border bg-field-800 px-4 text-sm font-medium text-ink-100 transition-all duration-200 hover:bg-field-700"
        >
          Back to home
        </Link>
        <Link
          href="/chat"
          className="inline-flex h-10 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-all duration-200 hover:bg-brand-400 hover:shadow-glow-ember"
        >
          Open chat
        </Link>
      </div>
    </main>
  );
}
