<p align="center">
  <img src="apps/web/public/brand/logo.svg" alt="MijlAI UI" width="72" height="72" />
</p>

<h1 align="center">MijlAI UI</h1>

<p align="center"><strong>Visual AI Agent Workflow Builder — build AI agent workflows you can actually see.</strong></p>

<p align="center">
  <a href="LICENSE.md"><img alt="License: Proprietary" src="https://img.shields.io/badge/license-Proprietary-f97316" /></a>
  <img alt="Node 20+" src="https://img.shields.io/badge/node-20%2B-09090b" />
  <img alt="pnpm 9" src="https://img.shields.io/badge/pnpm-9-09090b" />
</p>

<p align="center">
  A product of <a href="https://mhmodijla.com">Mhmod Nemr Alijla</a> · Proprietary — All Rights Reserved
</p>

Design agent graphs on a drag-and-drop canvas, execute them with a streaming
engine, and operate them as a multi-tenant SaaS — or self-host the whole stack
with Docker.

## Status

**Phase 1.5 — Scaffold + Brand** complete: monorepo, database schema, shared
workflow graph schema, infra services, CI, brand identity (see
[BRAND.md](BRAND.md)), rebranded landing page. Upcoming phases (tracked per
the build spec): auth & workspaces → canvas editor → execution engine →
real-time UI → triggers → templates → billing → production hardening.

## Quickstart

Prerequisites: **Node 20**, **pnpm 9**, **Docker** (with Compose v2).

```bash
cp .env.example .env
openssl rand -base64 32   # paste into NEXTAUTH_SECRET and CREDENTIAL_ENCRYPTION_KEY
pnpm install
pnpm docker:up            # postgres+pgvector, redis, minio
pnpm db:push              # creates schema + generates the client (auto-loads root .env)
pnpm db:seed              # demo@mijlai.dev / <DEMO_PASSWORD from your .env>
pnpm dev                  # http://localhost:3000
pnpm dev:host             # or: listen on 0.0.0.0:3000 (LAN / network access)
```

Commit the generated `pnpm-lock.yaml` — CI installs with `--frozen-lockfile`.

## Repository layout

| Path               | Package             | Purpose                                        |
| ------------------ | ------------------- | ---------------------------------------------- |
| `apps/web`         | `@mijlai/web`       | Next.js 15 app (landing, dashboard, canvas)    |
| `packages/db`      | `@mijlai/db`        | Prisma schema, client singleton, seed          |
| `packages/shared`  | `@mijlai/shared`    | Zod workflow graph schema + shared types       |
| `packages/engine`  | `@mijlai/engine`    | Execution engine (lands in Phase 4)            |
| `scripts/`         | —                   | Repo tooling (build info, header stamping)     |


## Environment variables

Copy `.env.example` to `.env` and fill in the values relevant to your environment.

| Variable | Required? | Purpose |
|---|---|---|
| `NODE_ENV` | yes | `development` or `production` |
| `DATABASE_URL` | yes | Postgres connection string |
| `REDIS_URL` | yes | Redis connection string |
| `NEXTAUTH_SECRET` | yes | Session secret (`openssl rand -base64 32`) |
| `NEXTAUTH_URL` | yes | Public app URL |
| `CREDENTIAL_ENCRYPTION_KEY` | yes | AES-256-GCM key for credentials (`openssl rand -base64 32`) |
| `DEMO_PASSWORD` | for `db:seed` | Demo user password |
| `OPENAI_API_KEY` | for chat | OpenAI provider |
| `ANTHROPIC_API_KEY` | for chat | Anthropic provider |
| `DEEPSEEK_API_KEY` | for chat | DeepSeek provider |
| `GROQ_API_KEY` | for chat | Groq provider |
| `GOOGLE_GENERATIVE_AI_API_KEY` | for chat | Gemini provider |
| `OLLAMA_BASE_URL` | for chat | Local Ollama endpoint |
| `S3_ENDPOINT` | no | MinIO/S3 endpoint |
| `S3_ACCESS_KEY` | no | S3 access key |
| `S3_SECRET_KEY` | no | S3 secret key |
| `S3_BUCKET` | no | S3 bucket |
| `RESEND_API_KEY` | no | Email transport |
| `SENTRY_DSN` | no | Error reporting |
| `LOG_LEVEL` | no | `debug`, `info`, `warn`, `error` |

## Scripts

| Command              | What it does                                      |
| -------------------- | ------------------------------------------------- |
| `pnpm dev`           | Start the web app (writes `build.json` first)     |
| `pnpm dev:host`      | Same, but binds `0.0.0.0:3000` (LAN access)       |
| `pnpm build`         | Production build, all packages                    |
| `pnpm lint`          | ESLint (flat config, typescript-eslint)           |
| `pnpm typecheck`     | `tsc --noEmit` across the workspace               |
| `pnpm test`          | Vitest across the workspace                       |
| `pnpm db:push`       | Push Prisma schema to the dev database            |
| `pnpm db:migrate`    | Create/apply a versioned migration                |
| `pnpm db:seed`       | Seed demo data (idempotent)                       |
| `pnpm docker:up`     | Start Postgres, Redis, MinIO                      |
| `pnpm build:info`    | Regenerate `apps/web/public/build.json`           |
| `pnpm headers:apply` | Stamp provenance headers onto source files        |

## Troubleshooting

- **`docker: unknown command: docker compose`** — install the Compose v2
  plugin: `sudo apt install -y docker-compose-v2` (docker.io) or
  `sudo apt install -y docker-compose-plugin` (Docker CE apt repo).
- **Prisma `P1012: Environment variable not found: DATABASE_URL`** — the
  Prisma CLI only reads `.env` next to where it runs (`packages/db/`). All
  `pnpm db:*` scripts wrap commands in `dotenv-cli` pointed at the repo-root
  `.env`; make sure that file exists (`cp .env.example .env`).
- **Prisma client "did not initialize"** — run `pnpm db:generate` (also runs
  automatically on `db:push`).

## Notes

- `DocumentChunk.embedding` is a `vector(1536)` column managed outside Prisma
  entirely. The `vector` extension, the column, and the ivfflat
  cosine-similarity index are all created by a raw-SQL migration in Phase 5.
  Similarity queries use `prisma.$queryRaw`.
- `ExecutionEvent` (not in the original model list) persists every streamed
  execution event so runs can be replayed and resumed (Layer 9 requirement).
- Next.js reads env from `apps/web/.env` only; Phase 2 adds the web-side env
  loading for auth.

---

<p align="center">
  © 2026 Mhmod Nemr Alijla · <a href="LICENSE.md">Proprietary License</a> · <a href="https://mhmodijla.com">mhmodijla.com</a> · <a href="BRAND.md">Brand</a><br/>
  "MijlAI" and the MijlAI logo are trademarks of Mhmod Nemr Alijla.
</p>

<!-- fp: mna-7f3a9c2e8b1d4f6a -->
