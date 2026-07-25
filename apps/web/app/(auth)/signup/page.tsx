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
import { useState } from 'react';

import { Badge } from '@/components/ui/badge';

export default function SignUpPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message ?? 'Registration failed');
      }

      await signIn('credentials', { email, password, callbackUrl: '/chat' });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed');
    } finally {
      setLoading(false);
    }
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
        <h1 className="mb-1 text-xl font-semibold text-ink-100">Create your account</h1>
        <p className="mb-5 text-sm text-ink-300">Start building AI agent workflows</p>

        {error ? (
          <div className="mb-4 rounded-md border border-state-failure/30 bg-state-failure/10 px-3 py-2 text-sm text-state-failure">
            {error}
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <label className="flex flex-col gap-1 text-left">
            <span className="text-xs font-medium text-ink-300">Name</span>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              autoComplete="name"
              className="h-10 rounded-md border border-input bg-field-900 px-3 text-sm text-ink-100 placeholder:text-ink-500 focus-visible:border-brand-500/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/25"
              placeholder="Your name"
            />
          </label>
          <label className="flex flex-col gap-1 text-left">
            <span className="text-xs font-medium text-ink-300">Email</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
              className="h-10 rounded-md border border-input bg-field-900 px-3 text-sm text-ink-100 placeholder:text-ink-500 focus-visible:border-brand-500/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/25"
              placeholder="you@example.com"
            />
          </label>
          <label className="flex flex-col gap-1 text-left">
            <span className="text-xs font-medium text-ink-300">Password</span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={8}
              autoComplete="new-password"
              className="h-10 rounded-md border border-input bg-field-900 px-3 text-sm text-ink-100 placeholder:text-ink-500 focus-visible:border-brand-500/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/25"
              placeholder="Min. 8 characters"
            />
          </label>
          <button
            type="submit"
            disabled={loading}
            className="mt-1 inline-flex h-10 items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground shadow-[0_1px_2px_rgb(0_0_0/0.4)] transition-all duration-200 hover:bg-brand-400 hover:shadow-glow-ember active:scale-[0.97] disabled:pointer-events-none disabled:opacity-45"
          >
            {loading ? 'Creating account...' : 'Create account'}
          </button>
        </form>
      </div>

      <p className="text-sm text-ink-400">
        Already have an account?{' '}
        <Link href="/signin" className="text-brand-400 hover:text-brand-300">
          Sign in
        </Link>
      </p>

      <div className="flex items-center gap-2">
        <Badge variant="thinking">Phase 2a</Badge>
        <span className="text-xs text-ink-500">Auth &amp; Workspaces</span>
      </div>
    </main>
  );
}