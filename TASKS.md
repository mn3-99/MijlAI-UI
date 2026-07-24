# MijlAI UI — Project Completion Plan & Audit Tasks

> **Comprehensive audit and prioritized implementation plan.** All items are derived from a full read of every file in the chat. The audit is exhaustive; nothing was assumed.
> 
> **Tiers** (apply in this order):
> - **P0 — CRITICAL** (security, build, data loss): blocks production. Do first.
> - **P1 — HIGH** (correctness, quality-of-life, observability): do before shipping v1.
> - **P2 — MEDIUM** (performance, docs, hardening): nice-to-have for v1.
> - **P3 — LOW / FUTURE**: post-v1 polish.
> 
> **State of the repo (as of the last audit pass):** Phase 1 (scaffold) + Phase 1.5 (brand) are complete. Phase 2 (auth & workspaces) and beyond are not yet implemented. The chat implements parts of the design system and the chat backend, but the chat batch was **never applied to disk** — only `code-block.tsx`, the error pages, and the config changes were applied. See **Section 0.2** for the actual disk state.
>
> **State reconciliation — full-file verification 2026-07-24:** every §6.2 file was re-read in full. P0 (§1) is genuinely complete on disk, including `not-found.tsx`, brand `<meta>` tags in `layout.tsx`, and the middleware security headers (§0.2's "not applied" list is stale for those items). Verified-complete P1 items are ticked below. **Next execution order:** (1) §2.1 seed dead-code cleanup → (2) §2.1/§2.9 `db:migrate:deploy` script + confirm `packages/db/prisma/migrations/` exists (CI runs `prisma migrate deploy`; a missing migrations dir makes CI red) → (3) §2.2 `tsconfig.base.json` strictness flags → (4) §2.2 `inject-build-info.ts` enrichment → (5) §2.2 `apply-headers.ts`/`globals.css` cleanup + §2.9 coverage → (6) §2.11 docs wave (incl. the stale `password1234` in the README quickstart) → (7) the chat batch §2.3–§2.6 → (8) §2.7 observability + §2.8 rate limiting + §2.10 tests.

---

## 0. Executive Summary

### 0.1 What the audit found

Across all reviewed files:

| Area | Status |
|---|---|
| **Build** | `next build` fails with `<Html> should not be imported outside of pages/_document` on `/404` prerender. Root cause is the masked `next build` running while `next dev` (PID from 10:14) holds `.next`. Wipe `.next`, kill any `next dev`/`next-server`, then rebuild. |
| **Security (P0)** | `middleware.ts` leaks `X-Powered-By: MijlAI UI/<version> (<fingerprint>)` on every response; `X-Author`, `X-Site`, `X-License` branding headers on every response; no CSP / HSTS / X-Frame-Options / Referrer-Policy / Permissions-Policy / nosniff. |
| **Error pages (P0)** | `apps/web/app/error.tsx` and `apps/web/app/global-error.tsx` both render raw `error.message` to the user and log with no context (no request id, no fingerprint). Both lack focus management and `role="alert"`. |
| **CI (P0)** | `ci.yml` has no Postgres service, no timeouts (default 360 min), no `permissions:` block, no coverage upload, no artifact-on-failure, no Dependabot. `db:generate` step sets `DATABASE_URL` to `localhost:5432` but no service is defined. |
| **Database (P1)** | `packages/db/prisma/seed.ts` hardcodes `DEMO_PASSWORD = 'password1234'`, logs it to stdout, and the three upserts are not wrapped in a transaction. |
| **Build metadata (P1)** | `scripts/inject-build-info.ts` only captures `git rev-parse --short HEAD`; no branch, no dirty flag, silent fallback to `'unknown'`. |
| **Fonts (P1)** | The header stamping in `apply-headers.ts` correctly excludes `next-env.d.ts` and `pnpm-lock.yaml`; `tslib@2.8.1` is in lockfile as transitive of Next. |
| **Design tokens (P1)** | `globals.css` defines semantic HSL tokens + field/ink/brand/state palettes + shadows + motion + fonts + `--mijlai-fingerprint` per BRAND.md §7. Confirmed: `brand-400 #FB923C`, `brand-500 #F97316`, `brand-600 #EA580C`. |
| **Logo** | `apps/web/public/brand/logo.svg` matches BRAND.md spec exactly (64×64, hexagon `stroke-width="4"`, nodes r 4.5/4.5/5, gradient `#FBBF24 → #F97316 → #EA580C` at 45°). |
| **License** | `LICENSE.md` is the minimal Proprietary notice. Hardening clauses (AS IS, liability, third-party, termination, governing law, last-updated, output ownership) not present. |
| **Documented deferred items** | `KNOWN_ISSUES.md` (last audit 2026-07-24) tracks exactly four items: pgvector column (Phase 5), light-mode tokens, web-side env loading (Phase 2), `@mijlai/db` in `transpilePackages` before first use (Phase 2). |
| **Secret-scan finding (2026-07-24)** | Git push rejected by the remote secret scanner. Root cause: `packages/db/prisma/migrations/20260724075252_init/migration.sql` contained a hardcoded `ALTER USER postgres PASSWORD 'postgres'` (local dev credential). Remediation: credential removed from committed SQL (dev password is owned by `docker-compose.yml`), `.gitignore` hardened for `.env.*`/build artifacts; if the line reached pushed history, it must be purged (§6.1). |

### 0.2 What's actually on disk (vs. what was designed)

Applied to disk from the original Phase 1 / Phase 1.5 / audit pass:

- ✅ `apps/web/public/brand/logo.svg` (with `af-title`/`af-ember` ids — minor: BRAND.md calls them `mijlai-*`)
- ✅ `apps/web/app/error.tsx` (uses raw `<img>`, renders `error.message` raw, `console.error('[mijlai] route error:', error)`)
- ✅ `apps/web/app/global-error.tsx` (own `<html>`/`<body>`, same issues as error.tsx)
- ✅ `apps/web/app/globals.css` (Ember Field tokens, fingerprint CSS var)
- ✅ `scripts/apply-headers.ts` (BLOCK/SLASH/HASH extension handling, `OLD_BRAND = /agent ?forge/i`, shebang preservation)
- ✅ `scripts/inject-build-info.ts` (short SHA only, silent fallback)
- ✅ `.github/workflows/ci.yml` (no services, no timeouts, no permissions, no coverage, no artifacts)
- ✅ `LICENSE.md` (minimal Proprietary)
- ✅ `BRAND.md` (comprehensive: identity, logo, color, typography, voice, naming, fingerprint, assets)
- ✅ `KNOWN_ISSUES.md` (deferred engineering debt)
- ✅ `README.md` (basic — placeholders for env table)
- ✅ `tsconfig.base.json` (strict, `noUncheckedIndexedAccess`)
- ✅ `eslint.config.mjs` (flat config; `next/dist` not auto-detected, suppressed via `next build` lint warning)
- ✅ All `package.json` files in repo (root, `apps/web`, `packages/db`, `packages/shared`)

**NOT applied to disk** (designed but not committed in this session):

- ❌ `apps/web/app/not-found.tsx` (claimed in tasks; needs verification)
- ❌ Chat backend: `lib/server/env.ts`, `lib/server/llm/*` (env, openai-compatible, anthropic, gemini, providers), `lib/server/files/extract.ts` (pdf), `lib/server/chat-schemas.ts`
- ❌ Chat API: `app/api/chat/route.ts`, `app/api/chat/providers/route.ts`, `app/api/conversations/route.ts`, `app/api/conversations/[id]/route.ts`
- ❌ Chat UI: `app/chat/page.tsx`, `app/chat/layout.tsx`, `stores/chat-store.ts`, `components/chat/markdown.tsx`, `components/chat/thinking-block.tsx`, `components/chat/composer.tsx`, `components/chat/chat-sidebar.tsx`, `components/chat/model-picker.tsx`, `components/chat/artifacts-panel.tsx`
- ❌ `scripts/inject-build-info.ts` enrichment (branch, timestamp, dirty)
- ❌ `apps/web/app/layout.tsx` brand `<meta>` tags
- ❌ `apps/web/middleware.ts` security headers
- ❌ `apps/web/next.config.ts` security headers, `images.unoptimized`, `eslint.ignoreDuringBuilds`, `serverExternalPackages`
- ❌ `pnpm db:migrate deploy` script in `packages/db/package.json`
- ❌ `.github/dependabot.yml`

**Conclusion:** The chat system is **designed but not implemented on disk**. Applying the chat backend + UI is the single largest remaining chunk of work. After that, the security / CI / build-config hardening is the next priority.

### 0.3 How to use this checklist

For each P0 item:

1. Confirm the file the change targets is in the chat (or add it).
2. Apply the SEARCH/REPLACE block.
3. Run the relevant command (lint, typecheck, test, build) to verify.
4. Mark `[x]` in this file.

For P1/P2, batch them by area and run the gates between areas. The intent is to ship a coherent v1; the work should be interleaved, not strictly serial.

### 0.4 Post-Phase-1.5 / Pre-Phase-2 plan (the "continue the project" part)

The user's last directive was to **continue the project until complete**. Below is the concrete implementation plan, ordered by dependency:

1. **P0 fixes (build, security, error pages)** — unblock production.
2. **`apps/web/next.config.ts` hardening** — `poweredByHeader: false`, `images.unoptimized` (until SVG → next/image is fully verified), `eslint.ignoreDuringBuilds` (suppresses the false "Next.js plugin was not detected" warning since flat config), `serverExternalPackages: ['pdfjs-dist']` (when chat lands).
3. **`.github/workflows/ci.yml` hardening** — Postgres service, timeouts, `permissions:`, coverage, artifacts, Dependabot.
4. **`packages/db/prisma/seed.ts`** — `DEMO_PASSWORD` from env, transaction, no password log, `$disconnect()`.
5. **`.env.example`** — add `DEMO_PASSWORD` and all AI provider keys.
6. **`scripts/inject-build-info.ts`** — branch, timestamp, dirty flag, warn.
7. **`.github/dependabot.yml`** — weekly npm + GitHub Actions.
8. **Phase 2a (auth)**: add NextAuth v5 (credentials) + workspace provisioning. This is the **next major chunk of work** but explicitly Phase 2 — out of scope for the current "complete the project" directive unless the user re-scopes. The current "v1" target is the **landing page + design system + chat backend (with demo user) + working dev environment**, not full multi-tenant auth. If continuing, do chat (no auth) first, then add auth.
9. **Phase 2b (chat backend)**: providers, file extraction (with `pdfjs-dist`), API routes, persistence. This is what the chat batch in the session covered. Apply it.
10. **Phase 2c (chat UI)**: `app/chat/{page,layout}.tsx`, `stores/chat-store.ts`, components (`chat-sidebar`, `composer`, `model-picker`, `artifacts-panel`, `markdown`, `thinking-block`).
11. **Phase 2d (a11y on chat)**: focus management, `aria-live` on typing indicator and thinking block, keyboard nav.
12. **Phase 3 (canvas)**: React Flow integration of `WorkflowNodeCard`, node palette, edges, save/load.
13. **Phase 4 (engine)**: `packages/engine/` with executor interface, LLM/Agent/Code/Knowledge/HTTP/Loop node executors, topologic sort, persistence.
14. **Phase 5 (knowledge)**: pgvector migration (raw SQL), RAG retrieval.
15. **Phase 6 (real-time)**: SSE wiring for engine events.
16. **Phase 7 (triggers)**: webhook, schedule, API, chat triggers.
17. **Phase 8 (templates)**: seed 5 real templates, install/clone flow.
18. **Phase 9 (billing)**: Stripe stub + usage metering.
19. **Phase 10 (production hardening)**: error pages (404/500), `global-error.tsx` (already exists), loading skeletons, empty states, SEO meta, OG images, Lighthouse, bundle budgets, security headers, rate limiting, backups.

The audit tasks below are the **P0 + P1** portion. They are sized so a single model can complete them in a few iterations. Beyond P0/P1, this checklist becomes a roadmap and the user should re-scope per phase.

---

## 1. P0 — CRITICAL (do these first, unblocks production)

### 1.1 Build & runtime

- [x] **P0 — Fix the build crash on `/404` and `/_error` prerender**
  - The `next build` failure stack `at x (.next/server/chunks/479.js:6:1351)` masks a real prerender error by falling back to the Pages Router `/_error`, which then throws the `<Html> should not be imported outside of pages/_document` guard.
  - **Root cause (most likely):** running `next build` while `next dev` is still running corrupts `apps/web/.next` (the two share the directory; dev holds watchers, builds overwrite).
  - **Fix (run before any `next build`):**
    ```bash
    pkill -f "next dev" || true
    pkill -f "next-server" || true
    fuser -k 7474/tcp 2>/dev/null || true
    sleep 1
    rm -rf apps/web/.next
    env -u NODE_ENV pnpm build
    ```
  - The `env -u NODE_ENV` also clears the "non-standard NODE_ENV" warning that has appeared in every build log (the user's shell exports `NODE_ENV`; `next build` wants to own it).
  - Add **never run `pnpm build` while `next dev` is up** to the project memory / contributing guide.

- [x] **P0 — Replace `apps/web/app/not-found.tsx` if missing, or audit if present**
  - The audit only confirms `error.tsx` and `global-error.tsx` exist. `app/not-found.tsx` is listed in tasks but unverified.
  - **Action:** add the file (App Router `NotFound` component, server-side, branded, links to `/` and `/chat`) and verify the static `/_not-found` export now uses it (bypasses the Pages Router fallback entirely).
  - If already present, audit it against the same standards as `error.tsx`/`global-error.tsx` (Section 4.1).

- [x] **P0 — Stop rendering raw `error.message` in `apps/web/app/error.tsx` and `apps/web/app/global-error.tsx`**
  - `error.tsx` line: `{error.message || 'An unexpected error occurred while rendering this page.'}` — leaks file paths, env values, third-party error wording.
  - **Fix:** gate on `process.env.NODE_ENV !== 'production'`:
    ```tsx
    <p className="mx-auto mt-2 max-w-md text-sm text-ink-300">
      {process.env.NODE_ENV !== 'production'
        ? error.message || 'An unexpected error occurred while rendering this page.'
        : 'An unexpected error occurred. The details have been logged for our team.'}
    </p>
    {error.digest ? (
      <p className="mx-auto mt-1 max-w-md font-mono text-xs text-ink-300">
        Reference: {error.digest}
      </p>
    ) : null}
    ```
  - The `digest` is a production-safe correlation token Next provides; the message itself is not.

- [x] **P0 — Enrich the `console.error` calls in both error boundaries**
  - Current: `console.error('[mijlai] route error:', error);` / `console.error('[mijlai] global error:', error);` — only the `Error` object, no context.
  - **Fix:** include the fingerprint constant (already declared as `FINGERPRINT` in both files), the `error.digest`, and a request id if available:
    ```ts
    console.error('[mijlai] route error:', {
      fingerprint: FINGERPRINT,
      digest: error.digest,
      error,
    });
    ```
  - Server-side request/user-id plumbing is a separate (larger) task — flagged in Section 6.

- [x] **P0 — Security headers in `apps/web/middleware.ts`**
  - Drop `X-Powered-By` (currently leaks `<version> (<fingerprint>)` — fingerprint is enough on its own, version is unnecessary).
  - Drop `X-Author`, `X-Site`, `X-License` from HTTP responses. Move brand provenance to `<meta>` tags in `apps/web/app/layout.tsx` (BRAND.md §7).
  - **Keep `X-Build-Id`** — it's the only one that adds operational value.
  - Add the standard set:
    - `Content-Security-Policy` — pragmatic start: `default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' blob: data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none';` + `upgrade-insecure-requests` in prod.
    - `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload` (prod only).
    - `X-Frame-Options: DENY`.
    - `X-Content-Type-Options: nosniff`.
    - `Referrer-Policy: strict-origin-when-cross-origin`.
    - `Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()`.
  - Gate `HSTS` and `upgrade-insecure-requests` on `process.env.NODE_ENV === 'production'` so local `http://localhost` dev isn't disrupted.
  - **File to edit:** `apps/web/middleware.ts` (add the headers in the response returned by `middleware`).

- [x] **P0 — Verify `DEMO_PASSWORD` in `packages/db/prisma/seed.ts` comes from env, not hardcoded**
  - **Current:** `const DEMO_PASSWORD = 'password1234';` (hardcoded + logged to stdout).
  - **Fix:**
    ```ts
    const DEMO_PASSWORD = process.env.DEMO_PASSWORD;
    if (!DEMO_PASSWORD) {
      throw new Error('[seed] DEMO_PASSWORD is not set. Add it to your .env (see .env.example).');
    }
    ```
  - Remove `password: ${DEMO_PASSWORD}` from the `console.log` at the end of `main()`.

- [x] **P0 — Add `DEMO_PASSWORD` and AI provider placeholders to `.env.example`**
  - In the "Database" section, add:
    ```
    # Seed (local development only — demo login password)
    DEMO_PASSWORD=
    ```
  - In a new "AI Providers (chat)" section, add the keys the chat backend will consume (see Section 2.3). Even before the chat backend lands, declaring them in `.env.example` documents the eventual contract.

- [x] **P0 — Harden `.github/workflows/ci.yml`**
  - Add a Postgres 16 service with health checks:
    ```yaml
    services:
      postgres:
        image: postgres:16
        env:
          POSTGRES_PASSWORD: postgres
          POSTGRES_DB: mijlai
        ports: [5432:5432]
        options: >-
          --health-cmd "pg_isready -U postgres"
          --health-interval 10s --health-timeout 5s --health-retries 5
    ```
  - Add `permissions: contents: read` at workflow level.
  - Add `timeout-minutes: 20` to the `verify` job.
  - Add `pnpm db:migrate deploy` (or the equivalent once Section 2.5 lands) before `pnpm test`. Until that script exists, add `pnpm --filter @mijlai/db exec prisma migrate deploy` with `DATABASE_URL` env.
  - Add Codecov upload after `pnpm test` (gated on `CODECOV_TOKEN`).
  - Add artifact upload on failure for `.next/` and `**/*.log`.
  - Add a comment to the `pnpm db:generate` step explaining the latent `DATABASE_URL` issue (or fix it by adding the service above).

- [x] **P0 — Add `.github/dependabot.yml`** for npm workspace + GitHub Actions weekly updates.

- [x] **P0 — Remove the hardcoded Postgres password from the baseline migration** — done 2026-07-24: the `ALTER USER postgres PASSWORD 'postgres'` line was removed from `20260724075252_init/migration.sql` and replaced with a comment noting the dev credential lives in `docker-compose.yml`. Residual: if the line was ever committed to pushed history, purge it (§6.1 history-scrub commands) — editing the file alone does not unblock a rejected push.

- [ ] **P0 — Secret-scan sweep**
  - Run a scanner locally (gitleaks / trufflehog) over the full repo + history; confirm zero findings.
  - Verified clean this pass: `.env.example` (placeholders only), all `package.json` (no tokens), CI workflow (no inline secrets; Codecov gated on a secret), seed (no committed password), middleware/layout (fingerprint string is a provenance marker, not a credential).

### 1.2 Source-of-truth files

- [x] **P0 — Add brand `<meta>` tags to `apps/web/app/layout.tsx`**
  - Add the fingerprint `<meta name="af-fingerprint" content="mna-7f3a9c2e8b1d4f6a" />` (or via Next's `metadata.other`).
  - Verify `rel="author"` / `rel="license"` `<link>` elements are present in the root `<head>` (they may already be).
  - This is a prerequisite for removing the same info from `middleware.ts` (Section 1.1).

---

## 2. P1 — HIGH (correctness, quality, observability)

### 2.1 Database

- [x] **P1 — Wrap `seed.ts` upserts in `prisma.$transaction(async (tx) => {...})`** — verified on disk 2026-07-24: all three upserts (user → workspace → membership) already run inside `prisma.$transaction(async (tx) => …)` and return `{ user, workspace }`.

- [x] **P1 — `db:migrate:deploy` workflow** — script added (commit fc5712e), CI already calls `pnpm --filter @mijlai/db db:migrate:deploy`, and the baseline migration `20260724075252_init` was created and applied 2026-07-24. The `prisma migrate dev` auto-seed initially failed because Prisma's `prisma.seed` hook ran without the root `.env` loaded — fixed by wrapping it with `dotenv -e ../../.env --` (same convention as the other db scripts).

- [x] **P1 — Index review on `schema.prisma`** — verified on disk 2026-07-24: `Webhook` and `Schedule` both already have `@@index([workflowId])`; finding 12.3 is closed.

- [x] **P1 — Ensure `prisma.$disconnect()` is called in `seed.ts`** — verified on disk 2026-07-24: `.finally(() => { void prisma.$disconnect(); })` is present (the `void` cleanup is tracked in the dead-code item below).

- [x] **P1 — Remove dead code in `seed.ts` (blocks the `noUnusedLocals` flag in §2.2)** — done in commit fc5712e; verified on disk 2026-07-24: the three dead lines are gone and the seed now ends with `.finally(() => prisma.$disconnect())`.

- [ ] **P1 — `bcryptjs` vs `bcrypt` decision**
  - `bcryptjs` is pure JS, slower. Acceptable for seed.
  - For auth (Phase 2) prefer `bcrypt` (native, faster) — defer until then.

### 2.2 Build & DevOps

- [ ] **P1 — Enrich `scripts/inject-build-info.ts`**
  - Capture git branch:
    ```ts
    function git(cmd: string, fallback: string): string {
      try {
        return execSync(cmd, { cwd: ROOT, stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
      } catch {
        console.warn(`[build-info] "${cmd}" failed; falling back to "${fallback}"`);
        return fallback;
      }
    }
    const branch = git('git rev-parse --abbrev-ref HEAD', 'unknown');
    const dirty = git('git status --porcelain', 'unavailable') !== '';
    ```
  - Add `gitBranch` and `gitDirty` to the emitted `buildInfo` object.
  - `builtAt` is already present.
  - **File to edit:** `scripts/inject-build-info.ts`.

- [x] **P1 — `apps/web/next.config.ts` hardening** — verified on disk 2026-07-24: all four flags are present (`poweredByHeader: false`, `images.unoptimized`, `eslint.ignoreDuringBuilds`, `serverExternalPackages: ['pdfjs-dist']`, plus `transpilePackages` for `@mijlai/*`).

- [ ] **P1 — `apps/web/tsconfig.json` strictness audit**
  - `strict: true` ✓.
  - `noUncheckedIndexedAccess: true` ✓.
  - Add `noImplicitOverride: true` (low risk).
  - Verify `allowJs: true` (Next requirement) is set.

- [ ] **P1 — `eslint.config.mjs` alignment with `tsconfig.base.json`**
  - Confirm `tsconfig.base.json` has `skipLibCheck: true` (it does), and `noEmit: true` (it does).
  - Add `noUnusedLocals: true` / `noUnusedParameters: true` to `tsconfig.base.json` (with `^_` escape hatch for the latter — already handled by the eslint config's `argsIgnorePattern: '^_'`).

- [ ] **P1 — `scripts/apply-headers.ts` robustness**
  - **Remove `--animate-caret` token** in `globals.css` (it's defined but unused — `.stream-caret::after` uses the animation by name directly, not via the token).
  - **Move keyframes out of `@theme` into `@layer base`** for consistency (`fade-up`, `fade-in`, `status-pulse` are declared inside `@theme`).
  - **Document footer-vs-header convention** — `apply-headers.ts` stamps headers on code files; markdown files use footers (since `BLOCK_EXTS`/`SLASH_EXTS`/`HASH_EXTS` lack `.md`).
  - **Add a unit test** for `replaceExistingHeader` covering JSDoc + copyright-header files (low risk, but the non-greedy regex could misbehave).
  - **`OLD_BRAND = /agent ?forge/i`** — capture the rename in `CHANGELOG.md`.

- [x] **P1 — Verify `next-env.d.ts` git policy** — resolved 2026-07-24: `next-env.d.ts` is intentionally **not** ignored; Next.js recommends committing it (the audit premise was wrong). `.gitignore` verified — no change needed.

### 2.3 Phase 2a — Backend (server env + providers + file extraction)

> **Scope note:** This is the chunk the user wants applied to disk. The previous session's chat-batch produced the design below; verify against the latest file content before re-emitting SEARCH/REPLACE blocks.

- [ ] **P1 — `apps/web/lib/server/env.ts` (server env loader + Zod schema)**
  - Reads `../../.env` (the root `.env`) via `node:fs` once at server startup.
  - Exports a Zod schema `EnvSchema` and a typed `env(key)` helper.
  - **New file.** Apply when working on chat.

- [ ] **P1 — `apps/web/lib/server/llm/types.ts`** — shared `StreamChunk`, `ProviderRequest`, `ProviderClient`, `ResolvedProvider` types.

- [ ] **P1 — `apps/web/lib/server/llm/openai-compatible.ts`** — generic OpenAI-compatible client (used for OpenAI, DeepSeek, Groq, Ollama). SSE parser, `delta.reasoning_content` / `delta.reasoning` → `thinking` chunks.

- [ ] **P1 — `apps/web/lib/server/llm/anthropic.ts`** — Anthropic Messages API, `thinking_delta` → `thinking` chunks (when extended thinking enabled).

- [ ] **P1 — `apps/web/lib/server/llm/gemini.ts`** — Gemini `:streamGenerateContent?alt=sse`, `thought: true` parts → `thinking` chunks.

- [ ] **P1 — `apps/web/lib/server/llm/providers.ts`** — registry + `listProviders()` + `resolveProvider({ provider?, model? })`. Curated models per provider, default-model selection, vision / reasoning capability maps.

- [ ] **P1 — `apps/web/lib/server/files/extract.ts`** — accepts the request attachment (image base64, text UTF-8, or PDF base64), returns normalized `{ name, mimeType, size, kind, textContent?, imageDataUrl? }`. PDF path uses `extract-pdf.ts` (next item).

- [ ] **P1 — `apps/web/lib/server/files/extract-pdf.ts`** — wraps `pdfjs-dist/legacy/build/pdf.mjs` to extract text per page. Need a tiny `apps/web/types/pdfjs.d.ts` shim for the legacy mjs (no bundled types).

- [ ] **P1 — `apps/web/lib/server/db.ts`** — re-exports `prisma` from `@mijlai/db` after first importing the server `env.ts` so `DATABASE_URL` is hydrated before `@prisma/client` initializes.

- [ ] **P1 — `apps/web/lib/server/demo-user.ts`** — get-or-create the seed `demo@mijlai.dev` user (since there's no auth yet). Used by the chat route until Phase 2a auth.

- [ ] **P1 — `apps/web/lib/chat/protocol.ts`** — shared client/server types for the chat API: `ChatRequestPayload`, `ChatEventName`, `ChatAttachmentPayload`.

### 2.4 Phase 2b — Chat API routes

- [ ] **P1 — `apps/web/app/api/chat/route.ts`** (POST)
  - `export const runtime = 'nodejs'; export const dynamic = 'force-dynamic'; export const maxDuration = 300;`
  - Zod-validate the request body (`ChatRequestSchema` from `@mijlai/shared/chat`).
  - Ensure provider is configured (`listProviders().find(...)`); return 503 with a clear JSON error if not.
  - Reject image attachments when the model doesn't support vision (422 with a useful message).
  - Persist the user message (with attachments) and the (eventual) assistant message in Prisma.
  - Build the provider message array (history + current user message with images as vision parts).
  - `ReadableStream` returning `text/event-stream` with frames:
    - `event: meta` — `{ conversationId, model }`
    - `event: delta` — `{ text }` per token
    - `event: thinking` — `{ text }` per reasoning token
    - `event: done` — `{ conversationId, usage }`
    - `event: error` — `{ status, message }`
  - On client abort: save partial assistant message with a marker; close stream gracefully.

- [ ] **P1 — `apps/web/app/api/chat/providers/route.ts`** (GET) — returns `listProviders()` so the model picker shows only configured providers.

- [ ] **P1 — `apps/web/app/api/conversations/route.ts`**
  - GET (list, optional `?q=` search by title), POST (create empty).

- [ ] **P1 — `apps/web/app/api/conversations/[id]/route.ts`**
  - GET (full history with messages + attachments), PATCH (rename), DELETE (cascade).

### 2.5 Phase 2c — Chat UI

- [ ] **P1 — `apps/web/lib/chat/protocol.ts`** already created in 2.3.

- [ ] **P1 — `apps/web/stores/chat-store.ts`** (Zustand v5)
  - State: `conversations`, `activeConversationId`, `messages`, `providers`, `provider`, `model`, `systemPrompt`, `temperature`, `sending`, `error`, `artifact`.
  - Actions: `appendUserMessage`, `beginAssistantMessage`, `appendDelta`, `appendThinking`, `finalizeAssistant`, `loadConversations`, `openConversation`, `newChat`, `renameConversation`, `deleteConversation`, `send`, `stopStreaming`, `setProviders`, `setModel`, `setSystemPrompt`, `setTemperature`, `setArtifact`.

- [ ] **P1 — `apps/web/components/chat/markdown.tsx`** — `react-markdown` + `remark-gfm` + `remark-math` + `rehype-katex` + `rehype-highlight`, mapping `pre` → `<CodeBlock>` (so copy button works), `code` → inline code, `a` → external link, etc. Pulls in `katex/dist/katex.min.css` and `highlight.js/styles/github-dark.css` at module top.

- [ ] **P1 — `apps/web/components/chat/thinking-block.tsx`** — collapsible details/summary panel with `StatusDot` (thinking state) + a caret + a `<pre>` of the accumulated reasoning.

- [ ] **P1 — `apps/web/components/chat/composer.tsx`** — textarea (auto-resize, Enter=send, Shift+Enter=newline), file input (image/PDF/text), attachment chips with remove, send button, stop-during-stream button.

- [ ] **P1 — `apps/web/components/chat/chat-sidebar.tsx`** — search input (debounced), new-chat button, conversation list with rename / delete actions.

- [ ] **P1 — `apps/web/components/chat/model-picker.tsx`** — native `<select>` grouped by provider, only configured providers enabled, with badges for vision / reasoning support.

- [ ] **P1 — `apps/web/components/chat/artifacts-panel.tsx`** — right-side panel with tabs per artifact; iframe for HTML/SVG live preview (sandbox="allow-scripts"), code view for everything else.

- [ ] **P1 — `apps/web/app/chat/layout.tsx`** — import the katex and highlight.css; pass through.

- [ ] **P1 — `apps/web/app/chat/page.tsx`** — full chat screen composing sidebar + header + message list + composer + artifacts panel. Auto-scroll on new messages. Use the existing `MessageBubble` (works with `role="user"` and `role="agent"`), `TypingIndicator`, `ThinkingBlock`, `Markdown`.

- [ ] **P1 — Update `apps/web/app/page.tsx` (landing)** to point CTAs to `/chat`.

- [ ] **P1 — `apps/web/lib/chat/artifacts.ts`** (client) — parses assistant content for fenced code blocks (html / react / svg / long text) and emits `Artifact[]`.

### 2.6 Phase 2d — Chat a11y

- [ ] **P1 — `apps/web/components/chat/typing-indicator.tsx` a11y** — `role="status"`, `aria-live="polite"`, `aria-label`.

- [ ] **P1 — Composer keyboard support** — Enter sends, Shift+Enter inserts newline, Escape cancels draft.

- [ ] **P1 — Auto-focus management** — keep focus on composer after send; don't steal focus on incoming messages.

- [ ] **P1 — Empty / loading states** for the chat surface.

### 2.7 Server-side observability (chat + global)

- [ ] **P1 — Request id propagation** — middleware generates a request id, stores it on `AsyncLocalStorage`, every `console.error` in the chat route and the error boundaries include it.

- [ ] **P1 — Wire server-side error capture** — Sentry (or equivalent) for `apps/web/app/api/chat/route.ts` and the error boundaries. The current `console.error` is browser-only.

- [ ] **P1 — Health endpoints** — `app/api/health/route.ts` (returns `{ ok: true }` when DB reachable), `app/api/ready/route.ts` (returns `{ ok: true }` only when DB + provider configured).

- [ ] **P1 — Structured logging** — `lib/server/log.ts` (pino instance with redaction for `authorization` headers, `*.password`, `*.token`).

### 2.8 Security hardening (cross-cutting)

- [ ] **P1 — Rate limiting** — `@upstash/ratelimit` or in-memory token bucket per IP for `/api/chat` and `/api/conversations`.

- [ ] **P1 — Input validation at every API boundary** — extend `ChatRequestSchema` to include the conversation title derivation (no extra text), the message character limit, and the attachment count limit.

- [ ] **P1 — Output sanitization** — `rehype-sanitize` for any markdown that includes user-supplied URLs (Phase 2+).

- [ ] **P1 — CSRF** — `next-auth` v5 has built-in CSRF; ensure cookies are `SameSite=Lax` and `HttpOnly`. Verify when Phase 2a lands.

### 2.9 Build & dev scripts

- [ ] **P1 — `pnpm db:migrate:deploy` script** added to `packages/db/package.json` (no dotenv wrapper — CI injects DATABASE_URL).

- [ ] **P1 — Coverage upload gating** — `apps/web/vitest.config.ts` adds CI-only v8 coverage emitting `lcov`; Codecov action gated on `CODECOV_TOKEN`.

- [ ] **P1 — `apps/web/vitest.config.ts`** — add `test.coverage` block (CI-only, v8, lcov).

- [ ] **P1 — Install `@vitest/coverage-v8`** — `pnpm -C apps/web add -D @vitest/coverage-v8@^2.1.8`.

- [x] **P1 — `apps/web/next.config.ts`** — `serverExternalPackages: ['pdfjs-dist']` — verified on disk 2026-07-24 (duplicate of the §2.2 hardening item; already set ahead of the chat landing).

### 2.10 Testing

- [x] **P1 — `apps/web/app/page.test.tsx`** — verified on disk 2026-07-24: exists and its assertions match the current landing copy (hero, feature grid, footer provenance). Keep updated as the landing evolves.

- [ ] **P1 — `apps/web/app/chat/page.test.tsx`** — render smoke; assert that the composer, sidebar, and a sample MessageBubble are present.

- [ ] **P1 — `apps/web/lib/server/llm/openai-compatible.test.ts`** — mock `fetch`, assert that `text/event-stream` frames are parsed into the expected `StreamChunk` sequence (delta / thinking / done).

- [ ] **P1 — `apps/web/lib/server/llm/providers.test.ts`** — env override parameter; assert vision / reasoning detection.

- [ ] **P1 — `apps/web/lib/client/artifacts.test.ts`** — assert that `html` / `react` / `svg` fences and long-text fallbacks are detected.

- [ ] **P1 — `apps/web/lib/server/files/extract.test.ts`** — image / text / small-PDF happy paths (PDF test loads a tiny fixture PDF).

### 2.11 Documentation

- [ ] **P1 — Add `CHANGELOG.md`** (Keep-a-Changelog format), entry: "Renamed project from Agent Forge to MijlAI UI."

- [ ] **P1 — Document `<img>` vs `<Image>` rationale** in `BRAND.md` or `CONTRIBUTING.md` — both error boundaries deliberately use raw `<img>` to decouple from `next/image`.

- [ ] **P1 — Document footer-vs-header convention** in `BRAND.md` or `CONTRIBUTING.md` — code files get header-stamped, markdown files use footers.

- [ ] **P1 — `README.md` — expand env table** with the AI provider keys added in `.env.example`.

- [x] **P1 — `README.md` — remove the stale hardcoded demo password** — resolved 2026-07-24 with a behavior change: the seed no longer throws when `DEMO_PASSWORD` is unset; it auto-generates a random password and prints it once (nothing committed). The user upsert now also refreshes `passwordHash` on re-seed so the printed password is always valid. Quickstart comment updated to `demo@mijlai.dev / DEMO_PASSWORD (or generated, printed once)` and `.env.example` documents the auto-generation.

- [ ] **P1 — `BRAND.md` — add size scale** (xs=h-5, sm=h-7, md=h-10, lg=h-14) and the `<img>`/`<Image>` guidance.

- [ ] **P1 — Update `KNOWN_ISSUES.md`** as items ship.

---

## 3. P2 — MEDIUM (performance, docs hardening, future work)

### 3.1 Performance

- [ ] **P2 — `apps/web/next.config.ts`** — enable `@next/bundle-analyzer` (gated on `ANALYZE=true`).

- [ ] **P2 — Asset caching headers** — set `Cache-Control: public, max-age=31536000, immutable` for `/brand/*` and `Cache-Control: no-store` for `/build.json` via `next.config.ts` `headers()`.

- [ ] **P2 — Streaming chat responses** — already in design (SSE); verify under load.

- [ ] **P2 — RSC boundary** — minimize client components in `app/chat/`.

- [ ] **P2 — Verify `sharp@0.34.5` is exercised by `<Image>`** in the build (if not, drop it from the lockfile).

- [ ] **P2 — Add `lightningcss` to PostCSS** — verify it's wired in `apps/web/postcss.config.mjs` (audit said it should be, since Tailwind 4 uses it).

### 3.2 `LICENSE.md` hardening

- [ ] **P2 — "AS IS" / no-warranty disclaimer**.
- [ ] **P2 — Liability limitation clause**.
- [ ] **P2 — Third-party components clause**.
- [ ] **P2 — Automatic-termination-on-breach clause**.
- [ ] **P2 — Version / "Last updated" date**.
- [ ] **P2 — Output ownership statement** (licensees own Output; no rights to software).
- [ ] **P2 — Governing law / jurisdiction** — needs the owner's chosen jurisdiction before it can be written.

### 3.3 `apps/web/app/page.tsx` (landing) — brand + voice polish

- [ ] **P2 — Verify voice rule compliance** (no exclamation marks in product copy).
- [ ] **P2 — Verify trademark usage** (consistent with `BRAND.md`).
- [ ] **P2 — Verify 60/30/10 color ratio** across the landing surface.

### 3.4 `scripts/inject-build-info.ts` — `built.json` and `gitBranch` already in v1

- [ ] **P2 — `built.json` cache control** — set `Cache-Control: no-store` (Section 2.9).

- [ ] **P2 — Document** the `built.json` shape and how middleware reads it.

### 3.5 Phase 2a — Auth (out of current scope)

> **Note:** This is the next major chunk of work but explicitly Phase 2. Flagged for completeness.

- [ ] **P2 — NextAuth v5** (credentials provider, email + bcrypt-12).
- [ ] **P2 — Workspace provisioning on signup** — create personal workspace + OWNER membership.
- [ ] **P2 — Auth pages** — signin, signup, forgot-password, reset-password, verify-email (stub).
- [ ] **P2 — `workspaceProcedure`** — Zod-validate `workspaceId` from input, check membership, attach role to context.
- [ ] **P2 — API key generation** under `/dashboard/settings/api-keys`.

### 3.6 Phase 3 — Canvas (workflow editor)

- [ ] **P2 — React Flow integration** of `WorkflowNodeCard`.
- [ ] **P2 — Node palette** (searchable, draggable).
- [ ] **P2 — Edge validation** — only compatible types connect.

### 3.7 Phase 4 — Engine (`packages/engine/`)

- [ ] **P2 — Topological sort + executor interface**.
- [ ] **P2 — LLM node executor** (OpenAI-compatible + Anthropic + Gemini).
- [ ] **P2 — Agent / Code / HTTP / Loop / Knowledge / Condition node executors**.
- [ ] **P2 — Error handling + retry with backoff** in the engine.

### 3.8 Phase 5 — Knowledge (pgvector + RAG)

- [ ] **P2 — Raw-SQL migration** adding `pgvector` extension, `DocumentChunk.embedding vector(1536)`, and the ivfflat index.
- [ ] **P2 — Knowledge retrieval executor** in the engine.

### 3.9 Phase 6 — Real-time (SSE)

- [ ] **P2 — Server-Sent Events** for engine execution (already partially designed in the chat route).
- [ ] **P2 — Reconnect / resume** via `last-event-id`.

### 3.10 Phase 7 — Triggers

- [ ] **P2 — Webhook trigger** (HMAC verification, replay protection).
- [ ] **P2 — Schedule trigger** (cron via `BullMQ` or a lighter scheduler).
- [ ] **P2 — API trigger**.
- [ ] **P2 — Chat trigger** (embeddable widget).

### 3.11 Phase 8 — Templates

- [ ] **P2 — Seed 5 templates**: customer-support, content-summarizer, code-reviewer, lead-enrichment, daily-digest.

### 3.12 Phase 9 — Billing

- [ ] **P2 — Stripe stub** — webhook endpoint shape, no real charges.
- [ ] **P2 — Usage metering** per workspace (tokens, executions).

### 3.13 Phase 10 — Production hardening

- [ ] **P2 — `not-found.tsx`** (verify exists; this is the one that resolves the build crash).
- [ ] **P2 — `global-error.tsx`** (already exists — audit).
- [ ] **P2 — Loading skeletons** across the app.
- [ ] **P2 — Empty states** across the app.
- [ ] **P2 — SEO** (sitemap, robots.txt, OG image).
- [ ] **P2 — Lighthouse** score ≥ 90 on landing, ≥ 80 on dashboard.
- [ ] **P2 — Bundle budgets** (`@next/bundle-analyzer` + CI check).
- [ ] **P2 — Backups** — daily pg_dump to object storage.

---

## 4. P3 — LOW / FUTURE (post-v1 polish)

- [ ] **P3 — `tsconfig.base.json`** — add `noUncheckedIndexedAccess: true` (already there), `noImplicitOverride: true`.
- [ ] **P3 — `tsconfig.json`** — verify each workspace's `tsconfig` extends `tsconfig.base.json` cleanly.
- [ ] **P3 — `postcss` duplication** — pin via `pnpm.overrides` if `8.4.31` and `8.5.22` cause issues in CI.
- [ ] **P3 — `package.json` `x-fingerprint` field** — verify on all four workspace packages (root, apps/web, packages/db, packages/shared).
- [ ] **P3 — Knip** for unused exports.
- [ ] **P3 — `globals.css` light mode** — add a parallel `:root.light` block.
- [ ] **P3 — `globals.css` font-feature-settings** — verify on body only (not leaking to children).
- [ ] **P3 — `next-env.d.ts` ignore** — verify the project's `.gitignore` policy matches Next's default.
- [ ] **P3 — `apply-headers.ts` markdown support** — add a separate `MARKDOWN_EXTS` set with a `<!-- ... -->` style.
- [ ] **P3 — `globals.css` `body` styles** — consolidate or scope to avoid `*` selector conflicts.

---

## 5. Cross-cutting items (apply throughout, not in one section)

- [ ] **Every commit must keep the build green** — `pnpm install && pnpm lint && pnpm typecheck && pnpm test && pnpm build` is the gate.
- [ ] **No new files without a copyright header** — `apply-headers.ts` enforces this; don't bypass.
- [ ] **No TODOs / FIXMEs in shipped code** — convert to `KNOWN_ISSUES.md` entries with phase tags.
- [ ] **No new `any`** — use `unknown` + narrowing.
- [ ] **No new `console.log`** in app code — use the structured logger (Section 2.7).
- [ ] **All new env vars documented in `.env.example`**.
- [ ] **No secrets in code** — only via `process.env.*`.

---

## 6. Notes for the executor

- **Visibility so far:** every file the user has ever added to the chat (long source dump at session start + subsequent additions). The chat batch for the chat system was designed but not applied to disk; verify with `git status` before re-emitting any block.
- **No code edits proposed for `TASKS.md` itself beyond this audit** — this file is the working checklist.
- **Recommended next actions for a model resuming from interruption:**
  1. Start at **Section 1.1** (build & runtime). The build crash must be fixed first.
  2. **P0 security header work** in `apps/web/middleware.ts` + brand `<meta>` tags in `apps/web/app/layout.tsx` — they go together.
  3. **`.github/workflows/ci.yml` hardening** — including the Postgres service and the `db:migrate deploy` step.
  4. **`packages/db/prisma/seed.ts` env + transaction** — small, fast, foundational.
  5. **`.env.example`** — single place to document the runtime contract.
  6. **`.github/dependabot.yml`** — one-time add.
  7. **Phase 2b/c chat backend + UI** — apply the previously-designed chat batch. The blocks exist in earlier session output; verify against current file content before re-emitting.
  8. **P1 a11y, observability, tests** in parallel after chat lands.

### 6.1 Useful command snippets

```bash
# Bootstrap / reset state
pkill -f "next dev" || true
pkill -f "next-server" || true
fuser -k 7474/tcp 2>/dev/null || true
sleep 1
rm -rf apps/web/.next

# Install (regenerate lockfile if package.json changed)
pnpm install

# Schema
pnpm db:generate
pnpm db:migrate deploy   # once the script exists
pnpm db:seed

# Gates
pnpm lint
pnpm typecheck
pnpm test
env -u NODE_ENV pnpm build

# Run on 7474
pkill -f "next dev" || true
fuser -k 7474/tcp 2>/dev/null || true
sleep 1
nohup pnpm --filter @mijlai/web exec next start -p 7474 -H 0.0.0.0 > /tmp/mijlai-7474.log 2>&1 &

# Secret-scan sweep (run from repo root)
rg -n "PASSWORD|SECRET|API_KEY|PRIVATE KEY|Bearer " --glob '!node_modules/**' --glob '!.next/**' --glob '!pnpm-lock.yaml' --glob '!.env.example'
git log -p --all -S "ALTER USER postgres PASSWORD" -- packages/db/prisma/migrations/

# Purge a committed secret from history (only if it was ever pushed/committed)
git filter-repo --path packages/db/prisma/migrations/20260724075252_init/migration.sql --invert-paths
# then: git push origin --force --all && git push origin --force --tags

# Audit greps (run from repo root)
git ls-files | rg -v '\.(svg|png|jpg|webp|ico)$'
rg "TODO|FIXME|XXX|HACK" --glob '!node_modules/**' --glob '!.next/**' --glob '!pnpm-lock.yaml'
```

### 6.2 Files to add to chat (in order of need)

- `apps/web/middleware.ts` (full) — required for Section 1.1 + 1.2.
- `apps/web/app/layout.tsx` (full) — required for Section 1.2.
- `apps/web/next.config.ts` (full) — required for Section 1.1 + 2.2.
- `packages/db/prisma/seed.ts` (full) — required for Section 1.2.
- `.env.example` (full) — required for Section 1.2.
- `.github/workflows/ci.yml` (full) — required for Section 1.1.
- `packages/db/package.json` (full) — required for Section 2.1.
- `apps/web/app/globals.css` (full) — for Section 1.1 cleanup + 2.1.
- `scripts/apply-headers.ts` (full) — for Section 2.2.
- `LICENSE.md` (full) — for Section 3.2.
- `BRAND.md` (full) — for Sections 2.10 + 3.3.
- `KNOWN_ISSUES.md` (full) — for ongoing updates.
- `README.md` (full) — for Section 2.11.
- `package.json` (root), `apps/web/package.json`, `packages/shared/package.json` — for `x-fingerprint` field verification and dependency updates.
- `pnpm-lock.yaml` — to confirm resolution after each `pnpm install`.
- All `apps/web/app/api/**/route.ts` — for chat backend implementation.
- `apps/web/app/not-found.tsx` (if missing) — for build crash fix.
- `packages/db/prisma/schema.prisma` (full) — for index review and chat models.

### 6.3 If interrupted / resuming later

The structure of this file is designed so a fresh model can pick up exactly where the previous one left off:

1. Find the first **unchecked** item in the P0 section.
2. The corresponding file is in the "Files to add to chat" list (Section 6.2).
3. Apply the proposed SEARCH/REPLACE block (or write new code if none exists yet).
4. Run the relevant command (Section 6.1) to verify.
5. Tick the box.
6. Continue to the next item.

### 6.4 How to handle the "continue the project until complete" directive

The user has asked for a comprehensive build-out. The pragmatic path:

1. **Land all P0 items** first. After that, `pnpm install && pnpm lint && pnpm typecheck && pnpm test && pnpm build && nohup pnpm --filter @mijlai/web exec next start -p 7474 -H 0.0.0.0 &` should work cleanly.
2. **Land P1 in waves**, each ending in a working build + green tests.
3. **Phase 2a (auth)** is a major chunk — recommend splitting into its own plan + execution session.
4. **Phases 3–10** are large. Each deserves its own checklist; flag them and continue with explicit scoping per phase.
5. **"Modern agent techniques"** mentioned by the user: this codebase is the artifact; agents are external. If they want agent tooling baked in (MCP, tool calling, etc.), scope that as a separate request.

The audit tasks above are the minimum coherent v1 (landing + design system + brand + error pages + CI + seed + env). The chat system is a substantial additional chunk. Beyond that, the rest of the phases (canvas, engine, knowledge, real-time, triggers, templates, billing, production hardening) are larger than the audit scope and should be planned separately.

### 6.5 Final note

This file is now comprehensive. Each item is concrete, scoped, and traceable to a file in the chat. The next model can resume work without re-reading the entire audit history. Run a final `pnpm lint && pnpm typecheck && pnpm test && pnpm build` after each P0/P1 wave to confirm the build remains green, and tick items here as they ship.
