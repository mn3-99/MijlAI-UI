/*
 * MijlAI UI — Visual AI Agent Workflow Builder
 * Copyright © 2026 Mhmod Nemr Alijla. All Rights Reserved.
 * Author:  Mhmod Nemr Alijla <contact@mhmodijla.com>
 * Site:    https://mhmodijla.com
 * License: Proprietary — see LICENSE.md
 * Fingerprint: mna-7f3a9c2e8b1d4f6a
 */

const features = [
  {
    title: 'Visual canvas',
    body: 'Compose agents, tools, memory, and logic on a drag-and-drop graph editor with live validation.',
  },
  {
    title: 'Streaming execution',
    body: 'Watch every node run in real time — token-by-token LLM output, per-step costs, and full replay.',
  },
  {
    title: '12+ node types',
    body: 'LLM, Agent, Tool, Memory, Prompt, Condition, Loop, HTTP, Code, Knowledge Retrieval, and more.',
  },
  {
    title: 'Credentials vault',
    body: 'AES-256-GCM encrypted provider keys, scoped per workspace, never returned to the client.',
  },
  {
    title: 'Triggers everywhere',
    body: 'Run workflows from webhooks, cron schedules, a REST API, or an embeddable chat widget.',
  },
  {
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

export default function LandingPage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-6xl flex-col px-6">
      <header className="flex items-center justify-between py-6">
        <a
          href="https://mhmodijla.com"
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-2.5"
        >
          <img
            src="/brand/logo.svg"
            alt="MijlAI UI logo"
            width={32}
            height={32}
            className="h-8 w-8"
          />
          <span className="text-lg font-semibold tracking-tight">MijlAI UI</span>
        </a>
        <nav className="flex items-center gap-6 text-sm text-zinc-400">
          <a href="#features" className="transition-colors hover:text-zinc-100">
            Features
          </a>
          <a href="#quickstart" className="transition-colors hover:text-zinc-100">
            Quickstart
          </a>
        </nav>
      </header>

      <section className="flex flex-col items-start gap-6 py-24">
        {/* fp: mna-7f3a9c2e8b1d4f6a */}
        <span className="rounded-full border border-brand-500/30 bg-brand-500/10 px-3 py-1 text-xs text-brand-300">
          Open source · Self-hostable · Type-safe end to end
        </span>
        <h1 className="max-w-3xl text-5xl font-bold leading-tight tracking-tight">
          Build AI agent workflows you can actually <span className="text-brand-400">see</span>.
        </h1>
        <p className="max-w-2xl text-lg text-zinc-400">
          MijlAI UI is a visual builder for production AI agents. Drag nodes onto a canvas, wire
          them together, and watch executions stream live — with per-step costs, retries, and full
          run history.
        </p>
        <div className="flex gap-3">
          <a
            href="#quickstart"
            className="rounded-md bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-brand-600"
          >
            Get started
          </a>
          <a
            href="#features"
            className="rounded-md border border-border px-5 py-2.5 text-sm font-medium text-zinc-300 transition-colors hover:border-brand-500/60"
          >
            Explore features
          </a>
        </div>
      </section>

      <section id="features" className="grid gap-4 py-16 sm:grid-cols-2 lg:grid-cols-3">
        {features.map((feature) => (
          <article
            key={feature.title}
            className="rounded-lg border border-border bg-card p-6"
          >
            <span className="mb-3 block h-1 w-8 rounded-full bg-gradient-to-r from-brand-400 to-brand-600" />
            <h2 className="mb-2 font-semibold">{feature.title}</h2>
            <p className="text-sm leading-relaxed text-zinc-400">{feature.body}</p>
          </article>
        ))}
      </section>

      <section id="quickstart" className="py-16">
        <h2 className="mb-4 text-2xl font-semibold tracking-tight">Run it locally in 2 minutes</h2>
        <pre className="overflow-x-auto rounded-lg border border-border bg-card p-5 font-mono text-sm leading-relaxed text-zinc-300">
          <code>{quickstart}</code>
        </pre>
      </section>

      <footer className="mt-auto flex items-center justify-between border-t border-border py-8 text-sm text-zinc-500">
        <span className="flex items-center gap-2">
          <img src="/brand/logo.svg" alt="" width={16} height={16} className="h-4 w-4" />
          MijlAI UI
        </span>
        <span>
          © 2026 Mhmod Nemr Alijla · Proprietary License ·{' '}
          <a href="https://mhmodijla.com" className="transition-colors hover:text-zinc-300">
            mhmodijla.com
          </a>
        </span>
      </footer>
    </main>
  );
}
