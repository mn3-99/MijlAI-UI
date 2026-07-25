/*
 * MijlAI UI — Visual AI Agent Workflow Builder
 * Copyright © 2026 Mhmod Nemr Alijla. All Rights Reserved.
 * Author:  Mhmod Nemr Alijla <contact@mhmodijla.com>
 * Site:    https://mhmodijla.com
 * License: Proprietary — see LICENSE.md
 * Fingerprint: mna-7f3a9c2e8b1d4f6a
 */

'use client';

import { signIn } from 'next-auth/react';
import Image from 'next/image';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense, useState } from 'react';

import { Badge } from '@/components/ui/badge';

function SignInForm() {
  const searchParams = useSearchParams();
  const error = searchParams.get('error');
  const callbackUrl = searchParams.get('callbackUrl') ?? '/chat';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    await signIn('credentials', { email, password, callbackUrl });
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 px-6 text-center">
      <Link href="/" className="flex items-center gap-2.5">
        <Image
          src="/brand/logo.svg"
          alt="MijlAI UI logo"
          width={28}
          height={28}
          className="h-7 w-7"
        />
        <span className="text-[15px] font-semibold tracking-tight text-ink-100">MijlAI UI</span>
      </Link>

      <div className="w-full max-w-sm rounded-xl border border-border bg-card p-6 shadow-elev-2">
        <h1 className="mb-1 text-xl font-semibold text-ink-100">Sign in</h1>
        <p className="mb-5 text-sm text-ink-300">Enter your credentials to continue</p>

        {error ? (
          <div className="mb-4 rounded-md border border-state-failure/30 bg-state-failure/10 px-3 py-2 text-sm text-state-failure">
            {error === 'CredentialsSignin'
              ? 'Invalid email or password'
              : 'An error occurred during sign in'}
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <label className="flex flex-col gap-1 text-left">
            <span className="text-xs font-medium text-ink-300">Email</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
              className="h-10 rounded-md border border-input bg-field-900 px-3 text-sm text-ink-100 placeholder:text-ink-500 focus-visible:border-brand-500/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/25"
              placeholder="demo@mijlai.dev"
            />
          </label>
          <label className="flex flex-col gap-1 text-left">
            <span className="text-xs font-medium text-ink-300">Password</span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
              className="h-10 rounded-md border border-input bg-field-900 px-3 text-sm text-ink-100 placeholder:text-ink-500 focus-visible:border-brand-500/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/25"
            />
          </label>
          <button
            type="submit"
            disabled={loading}
            className="mt-1 inline-flex h-10 items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground shadow-[0_1px_2px_rgb(0_0_0/0.4)] transition-all duration-200 hover:bg-brand-400 hover:shadow-glow-ember active:scale-[0.97] disabled:pointer-events-none disabled:opacity-45"
          >
            {loading ? 'Signing in...' : 'Sign in'}
          </button>
        </form>

        <div className="mt-4 flex items-center gap-2">
          <span className="h-px flex-1 bg-border" />
          <span className="text-xs text-ink-500">or</span>
          <span className="h-px flex-1 bg-border" />
        </div>

        <div className="mt-3 flex flex-col gap-2">
          <button
            type="button"
            onClick={() => signIn('google', { callbackUrl })}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-md border border-border bg-field-800 text-sm font-medium text-ink-100 transition-all duration-200 hover:bg-field-700"
          >
            Continue with Google
          </button>
          <button
            type="button"
            onClick={() => signIn('github', { callbackUrl })}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-md border border-border bg-field-800 text-sm font-medium text-ink-100 transition-all duration-200 hover:bg-field-700"
          >
            Continue with GitHub
          </button>
        </div>
      </div>

      <p className="text-sm text-ink-400">
        Don&apos;t have an account?{' '}
        <Link href="/signup" className="text-brand-400 hover:text-brand-300">
          Create one
        </Link>
      </p>

      <div className="flex items-center gap-2">
        <Badge variant="ember">Phase 2a</Badge>
        <span className="text-xs text-ink-500">Auth &amp; Workspaces</span>
      </div>
    </main>
  );
}

export default function SignInPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen flex-col items-center justify-center gap-6 px-6 text-center">
          <div className="h-7 w-7 animate-pulse rounded-full bg-field-700" />
          <div className="h-48 w-80 animate-pulse rounded-xl bg-field-800" />
        </main>
      }
    >
      <SignInForm />
    </Suspense>
  );
}