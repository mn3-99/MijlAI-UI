/*
 * MijlAI UI — Visual AI Agent Workflow Builder
 * Copyright © 2026 Mhmod Nemr Alijla. All Rights Reserved.
 * Author:  Mhmod Nemr Alijla <contact@mhmodijla.com>
 * Site:    https://mhmodijla.com
 * License: Proprietary — see LICENSE.md
 * Fingerprint: mna-7f3a9c2e8b1d4f6a
 */

import {
  BrainCircuit,
  Clock,
  GitBranch,
  KeyRound,
  LayoutGrid,
  MessagesSquare,
  MousePointer2,
  Webhook,
  Workflow,
  Zap,
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import type { CSSProperties } from 'react';

import { MessageBubble } from '@/components/chat/message-bubble';
import { Badge } from '@/components/ui/badge';
import { WorkflowNodeCard } from '@/components/workflow/node-card';

const features = [
  {
    icon: LayoutGrid,
    title: 'Visual canvas',
    body: 'Compose agents, tools, memory, and logic on a drag-and-drop graph editor with live validation.',
  },
  {
    icon: Zap,
    title: 'Streaming execution',
    body: 'Watch every node run in real time — token-by-token LLM output, per-step costs, and full replay.',
  },
  {
    icon: GitBranch,
    title: '12+ node types',
    body: 'LLM, Agent, Tool, Memory, Prompt, Condition, Loop, HTTP, Code, Knowledge Retrieval, and more.',
  },
  {
    icon: KeyRound,
    title: 'Credentials vault',
    body: 'AES-256-GCM encrypted provider keys, scoped per workspace, never returned to the client.',
  },
  {
    icon: Webhook,
    title: 'Triggers everywhere',
    body: 'Run workflows from webhooks, cron schedules, a REST API, or an embeddable chat widget.',
  },
  {
    icon: Clock,
    title: 'Multi-tenant by design',
    body: 'Workspaces, roles, API keys, usage metering, and audit logs built in from day one.',
  },
] as const;

const quickstart = `# requires: docker, node 20, pnpm 9
cp .env.example .env
pnpm install
pnpm docker:up
pnpm db:push && pnpm db:seed
pnpm dev`;

/** Staggered entrance cadence — one easing curve, ascending delays. */
function reveal(index: number): CSSProperties {
  return { animationDelay: `${index * 90}ms` };
}

export default function LandingPage() {
  return (
    <main className="relative flex min-h-screen flex-col overflow-x-clip">
      {/* Ambient field — two soft ember/teal glows behind glass, never above text contrast */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -top-40 left-1/2 h-[480px] w-[720px] -translate-x-1/2 rounded-full bg-brand-600/[0.07] blur-[120px]" />
        <div className="absolute bottom-0 right-[-160px] h-[380px] w-[480px] rounded-full bg-state-thinking/[0.05] blur-[120px]" />
      </div>

      <header className="sticky top-0 z-20 border-b border-white/[0.06] glass">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <Image src="/brand/logo.svg" alt="MijlAI UI logo" width={28} height={28} className="h-7 w-7" />
            <span className="text-[15px] font-semibold tracking-tight text-ink-100">MijlAI UI</span>
          </Link>
          <nav className="flex items-center gap-7 text-sm text-ink-300">
            <a href="#features" className="transition-colors duration-200 hover:text-ink-100">
              Features
            </a>
            <a href="#quickstart" className="transition-colors duration-200 hover:text-ink-100">
              Quickstart
            </a>
            <a
              href="https://mhmodijla.com"
              target="_blank"
              rel="noreferrer"
              className="transition-colors duration-200 hover:text-ink-100"
            >
              mhmodijla.com
            </a>
          </nav>
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-6">
        <section className="grid items-center gap-14 py-20 lg:grid-cols-[1.05fr_0.95fr] lg:py-28">
          {/* fp: mna-7f3a9c2e8b1d4f6a */}
          <div className="flex flex-col items-start gap-6">
            <div style={reveal(0)} className="animate-fade-up">
              <Badge variant="ember">Self-hostable · Type-safe end to end</Badge>
            </div>
            <h1
              style={reveal(1)}
              className="max-w-xl animate-fade-up text-4xl font-semibold leading-[1.12] tracking-[-0.02em] text-ink-100 sm:text-5xl"
            >
              Build AI agent workflows you can actually{' '}
              <span className="bg-gradient-to-r from-brand-300 to-brand-500 bg-clip-text text-transparent">
                see
              </span>
              .
            </h1>
            <p
              style={reveal(2)}
              className="max-w-lg animate-fade-up text-lg leading-[1.65] text-ink-300"
            >
              MijlAI UI is a visual builder for production AI agents. Drag nodes onto a canvas,
              wire them together, and watch executions stream live — with per-step costs, retries,
              and full run history.
            </p>
            <div style={reveal(3)} className="flex animate-fade-up flex-wrap gap-3 pt-1">
              <a
                href="#quickstart"
                className="inline-flex h-11 items-center justify-center rounded-md bg-primary px-5 text-sm font-medium text-primary-foreground shadow-[0_1px_2px_rgb(0_0_0/0.4)] transition-all duration-200 ease-out hover:bg-brand-400 hover:shadow-glow-ember active:scale-[0.97]"
              >
                Get started
              </a>
              <a
                href="#features"
                className="inline-flex h-11 items-center justify-center rounded-md border border-border bg-field-800 px-5 text-sm font-medium text-ink-100 transition-all duration-200 ease-out hover:border-ink-500/40 hover:bg-field-700 active:scale-[0.97]"
              >
                Explore features
              </a>
            </div>
          </div>

          {/* Live-system vignette — real Ember Field primitives, zero mock chrome */}
          <div
            style={reveal(2)}
            className="relative hidden animate-fade-up flex-col gap-4 lg:flex"
            aria-label="Product preview"
          >
            <WorkflowNodeCard
              icon={<BrainCircuit className="h-4 w-4" aria-hidden />}
              title="Triage Agent"
              subtitle="gpt-4o · streaming"
              status="executing"
            >
              Classifying inbound message and drafting a reply…
            </WorkflowNodeCard>
            <div className="ml-10 flex flex-col gap-3">
              <MessageBubble role="user">Summarize this ticket and suggest next steps.</MessageBubble>
              <MessageBubble role="agent" status="thinking" streaming>
                The ticket reports a failed webhook delivery after the 2.1 deploy. Root cause
                appears to be…
              </MessageBubble>
            </div>
            <WorkflowNodeCard
              icon={<Workflow className="h-4 w-4" aria-hidden />}
              title="Send Reply"
              subtitle="http_request"
              status="completed"
              accent="bg-state-success"
              className="ml-auto"
            />
            <span
              aria-hidden
              className="absolute -right-3 top-6 text-ink-500 animate-status-pulse"
            >
              <MousePointer2 className="h-4 w-4" aria-hidden />
            </span>
          </div>
        </section>

        <section id="features" className="scroll-mt-24 py-14">
          <h2 className="mb-2 text-sm font-medium uppercase tracking-[0.14em] text-ink-400">
            Capabilities
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature, i) => (
              <article
                key={feature.title}
                style={reveal(i)}
                className="group animate-fade-up rounded-xl border border-border bg-card p-6 shadow-elev-1 transition-[border-color,box-shadow,transform] duration-300 ease-out hover:-translate-y-0.5 hover:border-brand-500/25 hover:shadow-elev-2"
              >
                <span className="mb-4 flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-field-800 text-ink-300 transition-colors duration-300 group-hover:border-brand-500/30 group-hover:text-brand-400">
                  <feature.icon className="h-4 w-4" aria-hidden />
                </span>
                <h3 className="mb-1.5 text-[15px] font-semibold text-ink-100">{feature.title}</h3>
                <p className="text-sm leading-[1.65] text-ink-300">{feature.body}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="quickstart" className="scroll-mt-24 py-14">
          <h2 className="mb-2 text-sm font-medium uppercase tracking-[0.14em] text-ink-400">
            Quickstart
          </h2>
          <p className="mb-5 text-2xl font-semibold tracking-tight text-ink-100">
            Run it locally in two minutes
          </p>
          <pre className="overflow-x-auto rounded-xl border border-border bg-field-950 p-5 font-mono text-[13px] leading-relaxed text-ink-200 shadow-elev-1">
            <code>{quickstart}</code>
          </pre>
        </section>

        <section className="py-14 pb-20">
          <div className="glass flex flex-col items-start justify-between gap-5 rounded-2xl border border-white/[0.06] p-8 shadow-elev-2 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-field-800">
                <MessagesSquare className="h-4.5 w-4.5 text-brand-400" aria-hidden />
              </span>
              <div>
                <h2 className="text-lg font-semibold text-ink-100">The canvas is next</h2>
                <p className="text-sm text-ink-300">
                  Auth &amp; workspaces land in Phase 2 — then the full node editor.
                </p>
              </div>
            </div>
            <a
              href="#quickstart"
              className="inline-flex h-10 items-center justify-center rounded-md border border-border bg-field-800 px-4 text-sm font-medium text-ink-100 transition-all duration-200 ease-out hover:border-brand-500/40 hover:bg-field-700 active:scale-[0.97]"
            >
              Set up your local build
            </a>
          </div>
        </section>
      </div>

      <footer className="border-t border-white/[0.06]">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-7 text-sm text-ink-400">
          <span className="flex items-center gap-2">
            <Image src="/brand/logo.svg" alt="" width={16} height={16} className="h-4 w-4" />
            MijlAI UI
          </span>
          <span>
            © 2026 Mhmod Nemr Alijla · Proprietary License ·{' '}
            <a
              href="https://mhmodijla.com"
              className="transition-colors duration-200 hover:text-ink-200"
            >
              mhmodijla.com
            </a>
          </span>
        </div>
      </footer>
    </main>
  );
}
