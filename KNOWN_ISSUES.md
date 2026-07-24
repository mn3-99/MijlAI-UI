# Known Issues & Deferred Work

Intentional, scheduled engineering debt. Each entry names the phase that
resolves it. Last audit: 2026-07-24.

## Deferred by design

- **pgvector column + ivfflat index** — `DocumentChunk.embedding vector(1536)`
  is created by a raw-SQL migration in Phase 5; Prisma cannot manage vector
  columns. Reads use `prisma.$queryRaw`. (See `schema.prisma`, README §Notes.)
- **Light-mode tokens** — the Ember Field system ships dark-only tokens
  (`.dark` in `globals.css`); the light palette + toggle land with settings
  work in a later phase.
- **Web-side env loading** — Next.js reads `apps/web/.env` only; Phase 2
  (auth) introduces the web env loader for `NEXTAUTH_*` / OAuth keys.
  (Already noted in README §Notes.)
- **`@mijlai/db` in `transpilePackages`** — declared ahead of its first
  import; Phase 2 wires the Prisma client into the web app and adds the
  dependency.

---

© 2026 Mhmod Nemr Alijla · Proprietary — All Rights Reserved · mhmodijla.com

<!-- fp: mna-7f3a9c2e8b1d4f6a -->
