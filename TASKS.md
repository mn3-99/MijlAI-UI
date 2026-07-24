# Project Review — Tasks Checklist

> Comprehensive review of MijlAI UI. Treat items as a backlog for another model / engineer to execute. Items already done can be checked off.

---

## 1. Security

### 1.1 Headers — `apps/web/middleware.ts`
- [ ] **Remove or scope `X-Powered-By`** — currently leaks exact version + a `FINGERPRINT` (commit hash) on every response. Helps attackers fingerprint and target known CVEs. Decision: drop entirely, or only set on HTML responses (not static assets / API).
- [ ] **Remove branding headers from middleware (`X-Author`, `X-Site`, `X-License`)** — currently emitted on every response (HTML, static assets, API). If branding is required, move to `<meta>` tags in the HTML layout instead.
- [ ] **Add baseline security headers**
  - `Content-Security-Policy` (at minimum a strict `default-src`).
  - `Strict-Transport-Security` with `max-age`, `includeSubDomains`, `preload`.
  - `X-Frame-Options: DENY` (or `frame-ancestors` in CSP).
  - `Referrer-Policy: strict-origin-when-cross-origin`.
  - `Permissions-Policy` locking down camera, mic, geolocation, payment, USB, etc.
  - `X-Content-Type-Options: nosniff`.

### 1.2 Secrets & configuration
- [ ] **Verify `DEMO_PASSWORD` in `packages/db/prisma/seed.ts` comes from `.env`** — must NOT be hardcoded in source.
- [ ] **Add `.env.example`** with placeholder values for every required variable.
- [ ] **Audit environment variables** — ensure no secrets are committed.

### 1.3 Auth & sessions
- [ ] **Cookie / session review** — verify `HttpOnly`, `Secure`, `SameSite=Lax|Strict` on session cookies.
- [ ] **CSRF protection** on state-changing endpoints.
- [ ] **Rate limiting** on auth, message-send, and other abuse-prone endpoints.

### 1.4 Input / output
- [ ] **Input validation at API boundaries** — Zod (or equivalent) schemas for every route (shared package already exposes `zod@3.25.76`).
- [ ] **Output sanitization** — any user-rendered HTML must be sanitized (e.g. DOMPurify).

### 1.5 Error handling information disclosure
- [ ] **Production error page must NOT render raw `error.message`** (`apps/web/app/error.tsx`) ✅ confirmed
  - Renders `error.message || 'An unexpected error occurred while rendering this page.'` directly to the user.
  - In production this can leak internal info: file paths, env var values, third-party error wording, partial stack traces embedded in messages.
  - Gate on `process.env.NODE_ENV !== 'production'`, or always show a generic message and send the real error only to logs / Sentry.
- [ ] **Error boundary log lacks context** (`apps/web/app/error.tsx`) ✅ confirmed
  - `console.error('[mijlai] route error:', error);` carries only the `Error` object.
  - Should include request ID, user ID (if known), and the fingerprint from middleware.
  - This log is the primary signal for production incidents; treat it like a real observability event.

---

## 2. Build & DevOps / CI/CD

### 2.1 Build metadata
- [ ] **Enrich `scripts/inject-build-info.ts`**
  - Capture git branch.
  - Capture build timestamp (ISO 8601).
  - Capture dirty flag (uncommitted changes present?).
  - Optionally capture release/version from package or env var.
  - Warn (don't silently fail) when falling back to `'unknown'`.

### 2.2 GitHub Actions — `.github/workflows/ci.yml`
- [ ] **`ci.yml` is present** ✅ confirmed (reviewed). Add:
  - **Postgres service container** (currently missing):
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
  - `db:generate` (likely `prisma generate`) does NOT need a DB, but **`pnpm test` will fail** if any test touches the DB. Add `pnpm db:migrate deploy` (or equivalent) before `pnpm test`.
  - **`timeout-minutes`** on the job (currently defaults to 360 — cap to ~20).
  - **`permissions:` block** at workflow level:
    ```yaml
    permissions:
      contents: read
    ```
  - **Coverage upload** step after `pnpm test` (Codecov / Coveralls).
  - **Artifact upload on failure** (`.next/`, logs) for debugging.
  - **Node version matrix** if multiple Node versions are supported (currently only Node 20).
  - **Dependabot / Renovate** enabled for automated dependency PRs.
- [ ] **Header hygiene on `.github/workflows/ci.yml`** — currently includes the MijlAI copyright block at the top. Verify that's intended for the public workflow file (visible in the repo); if not, move the copyright comment into a separate `CODEOWNERS` / `LICENSE` reference.

### 2.3 Other build/devops
- [ ] **Add `.github/workflows/deploy.yml`** if missing — staging + production.
- [ ] **Preview environments for PRs** (Vercel / Cloudflare / etc.) — verify config.
- [ ] **`Dockerfile` for web/db services** — verify if applicable.
- [ ] **Lockfile committed** — `pnpm-lock.yaml` ✅ present.
- [ ] **`build:info` depends on git** — `actions/checkout@v4` default `fetch-depth: 1` is enough for `git rev-parse HEAD`, but if future scripts need branch/refs, bump to `fetch-depth: 0`.
- [ ] **Verify pnpm v9 matches the lockfile** — `lockfileVersion: '9.0'` ✅.
- [ ] **Verify Node 20 matches the project's actual minimum** — `@types/node@20.19.43` ✅.

### 2.4 Asset pipeline
- [ ] **Add SVG optimization to the build**
  - `apps/web/public/brand/logo.svg` ships with comments and whitespace intact.
  - Wire SVGO (or `next-svgr` / `@svgr/webpack`) to strip comments, minify paths, and optionally convert to React components for tree-shaking.
- [ ] **Verify the public asset pipeline**
  - Confirm Next.js public root maps to `apps/web/public/`.
  - Confirm `/brand/logo.svg` is reachable from a cold deploy and not behind auth.

---

## 3. Database

- [ ] **Wrap `packages/db/prisma/seed.ts` in `prisma.$transaction([...])`** if seeding multiple related records.
- [ ] **Call `prisma.$disconnect()` at end of seed** to avoid hanging connections.
- [ ] **Idempotency of seed** — verify every model uses `upsert` (or delete-then-create in a transaction).
- [ ] **Seed related models** — add minimal orgs / projects / conversations so the UI isn't empty.
- [ ] **Migrations committed** — `packages/db/prisma/migrations/*` present and consistent.
- [ ] **No `prisma db push` in production scripts.**
- [ ] **Index review** — add indexes for high-cardinality `where` columns and common composite patterns.
- [ ] **Backups & restore plan** documented (if self-hosted DB).

---

## 4. UI / Accessibility

### 4.1 Error & 404 boundaries — `apps/web/app/error.tsx`
- [ ] **`apps/web/app/error.tsx`** ✅ confirmed.
  - Verify `apps/web/app/not-found.tsx` exists (404 page).
  - Verify `apps/web/app/global-error.tsx` exists for root-level failures.
  - **Move focus to "Try again" button on mount** so keyboard users land on the recovery action.
  - Wrap the recovery region in `role="alert"` or use `aria-live="assertive"` so the error + recovery are announced.

### 4.2 Chat typing indicator — `apps/web/components/chat/typing-indicator.tsx`
- [ ] **a11y**
  - Add `role="status"` and `aria-live="polite"` (or `assertive` if urgent).
  - Ensure `label` is announced by screen readers.

### 4.3 Focus & keyboard
- [ ] **Focus management in chat**
  - Sending a message should keep focus on the input.
  - Incoming messages should not steal focus unless expected.
- [ ] **Keyboard support**
  - Enter to send, Shift+Enter for newline.
  - Escape closes any open modal / menu.

### 4.4 Color & contrast
- [ ] **Color contrast** audit on all variants of `apps/web/components/ui/badge.tsx` and `status-dot.tsx`.
- [ ] **`apps/web/components/ui/status-dot.tsx`** — don't rely on color alone; add a label or icon.

### 4.5 Loading / empty states
- [ ] **Loading states** for all async UI surfaces.
- [ ] **Empty states** for lists / inboxes / conversations.

### 4.6 Brand asset — `apps/web/public/brand/logo.svg`
- [ ] **Verify brand asset exists** ✅ confirmed at `apps/web/public/brand/logo.svg`.
- [ ] **`apps/web/public/brand/logo.svg` improvements** ✅ reviewed
  - Add a `<desc>` element for a richer screen-reader description (e.g. "Hexagonal ember gradient with a three-node agent graph.").
  - When the logo is used **decoratively** (alongside visible brand text), the consumer should pass `aria-hidden="true"` on the SVG / its `<Image alt="" />`.
  - When the logo is the **only** brand marker (no visible text), the current `role="img"` + `<title>` is correct.
  - Strip comments on build (SVGO) — currently a `<!-- … © … fp:… -->` block and inline comments are shipped to clients.
- [ ] **Document a brand-asset usage pattern** — define one rule (decorative vs. semantic) and apply consistently across the app to avoid a11y drift.

### 4.7 Design tokens (Tailwind 4)
- [ ] **Verify custom Tailwind design tokens exist**
  - `error.tsx` and `ci.yml` reference classes like `text-state-failure`, `text-ink-100`, `text-ink-300`, `border-border`, `bg-field-800`, `hover:bg-field-700`, `bg-primary`, `text-primary-foreground`, `hover:bg-brand-400`, `shadow-glow-ember`, `hover:shadow-glow-ember`. Confirm each is defined in the Tailwind 4 config; otherwise the styles silently no-op.

---

## 5. Performance

- [ ] **Bundle analysis** — `@next/bundle-analyzer` (or equivalent); document a threshold.
- [ ] **Image optimization** — Next.js `<Image>` everywhere user / static images render. SVGs go through `<Image unoptimized />` or SVGR; verify the chosen path.
- [ ] **Font loading** — `next/font` to avoid CLS.
- [ ] **Streaming** for chat responses (if not already).
- [ ] **RSC boundary** — minimize client components; keep chat shell server-side where possible.
- [ ] **Cache strategy** — review `fetch` cache, `revalidate`, CDN cache headers.
- [ ] **Asset caching headers**
  - Static assets under `/brand/*` should get a long `Cache-Control: public, max-age=31536000, immutable`.
  - Confirm this is set via `next.config.ts` headers or the CDN config.
- [ ] **Sharp** is pulled in by Next (`sharp@0.34.5` with libvips) — verify it's actually used by `<Image>` optimization or drop the optional install.

---

## 6. Observability

- [ ] **Error tracking** — Sentry (or equivalent) on both client and server. (`error.tsx` is the natural integration point.)
- [ ] **Structured logging** — JSON logs on server runtime.
- [ ] **Request IDs** — propagate from middleware → handlers → logs → responses. Wire into `error.tsx`'s `useEffect` log.
- [ ] **Health / readiness endpoints** — `/api/health`, `/api/ready`.
- [ ] **Metrics** — basic counters for messages sent, errors, p50 / p95 latency.
- [ ] **User / fingerprint correlation** — every error log should carry the middleware fingerprint (already in build metadata) for cross-referencing with deployment.

---

## 7. Testing

- [ ] **Unit tests** for `packages/db` and any utility libs.
- [ ] **Component tests** for UI primitives (`badge`, `status-dot`, `typing-indicator`).
- [ ] **Integration tests** for API routes.
- [ ] **E2E tests** (Playwright) for the main user flow: login → chat → send → receive.
- [ ] **`pnpm test` wired into CI** ✅ present, but verify it actually runs (no DB available currently — see Section 2.2).
- [ ] **Coverage threshold** — set a realistic floor and enforce in CI.
- [ ] **Visual regression** (optional) — Chromatic / Percy for UI primitives, including the brand SVG at multiple sizes.
- [ ] **Error boundary test** — at least one route should have a test that triggers an error and asserts the error UI renders.

---

## 8. Type safety & lint

- [ ] **`tsconfig.json` is strict**
  - `strict: true`, `noUncheckedIndexedAccess: true`, `noImplicitOverride: true`.
- [ ] **ESLint config** — flat config preferred, sensible rule set. (`eslint@9.39.5`, `typescript-eslint@8.65.0`, `@next/eslint-plugin-next@15.5.21` are already installed.)
- [ ] **Prettier** — committed `.prettierrc`. (`prettier@3.9.6` installed.)
- [ ] **Knip (or similar)** — detect unused exports / files.
- [ ] **No `any` in shipped code** — use `unknown` + narrowing.

---

## 9. Documentation

- [ ] **`README.md`** — quick start, scripts, env, architecture overview.
- [ ] **`CONTRIBUTING.md`** — dev workflow, PR conventions.
- [ ] **`LICENSE`** ✅ file is `LICENSE.md` (matches what `error.tsx` references). Optional hardening:
  - Add a "AS IS" / no-warranty disclaimer.
  - Add a liability limitation clause.
  - Add a third-party-components clause ("Third-party components are governed by their respective licenses.").
  - Add an automatic-termination-on-breach clause.
  - Add governing-law / jurisdiction.
  - Add a version or "Last updated" date.
  - Add an explicit statement on **ownership of output produced by the tool** (especially relevant since the product is an "AI Agent Workflow Builder").
- [ ] **Architecture diagram** — especially the real-time / chat data flow.
- [ ] **`.env.example`** — every required variable documented.
- [ ] **Brand assets guide** — where the logo lives, when to use it decoratively vs. semantically, color contrast expectations.

---

## 10. License / IP consistency

- [ ] **`LICENSE.md` vs `X-License` middleware header** ✅ consistent ("Proprietary").
- [ ] **`LICENSE.md` vs source-file headers** ✅ consistent (© 2026 Mhmod Nemr Alijla, All Rights Reserved).
- [ ] **Author attribution in middleware** (`X-Author: Mhmod Nemr Alijla`, `X-Site: https://mhmodijla.com`) — confirm intentional for the deployed product; otherwise remove.
- [ ] **Source-file copyright headers** — `error.tsx` and `ci.yml` carry full copyright + author + license blocks. Confirm this convention is applied uniformly (or removed) across all source files; otherwise it's inconsistent and provides weak IP protection.

---

## 11. Stack & dependency hygiene (from `pnpm-lock.yaml`)

- [ ] **Confirmed versions** ✅
  - React `19.2.8`, React-DOM `19.2.8`, Next `15.5.21`, Tailwind `4.3.3` + `@tailwindcss/postcss@4.3.3`, Vitest `2.1.9` (via Vite `5.4.21`), Zod `3.25.76`, Prisma `5.22.0`, `bcryptjs@2.4.3`, `@types/bcryptjs@2.4.6`, `dotenv-cli@8.0.0`, `typescript@5.9.3`, `typescript-eslint@8.65.0`, `eslint@9.39.5`, `prettier@3.9.6`, pnpm `9`, Node `20` line.
  - Workspace package `@mijlai/shared` linked into `apps/web` — confirm `@mijlai/shared` is the right name (not `@mijlaiui/shared`); affects public typings.
- [ ] **Confirm Node 20 is the minimum supported version** — pin in `.nvmrc` and `engines` field.
- [ ] **Bleeding-edge stack** — React 19, Next 15.5.21, Tailwind 4. Verify every dep in `^` ranges matches the resolved versions to avoid surprise majors.
- [ ] **`bcryptjs` instead of `bcrypt`** — pure JS, slower; acceptable for seed, reconsider for hot auth paths.
- [ ] **Vitest only** — no Playwright / Cypress in lockfile; if e2e is planned, add a separate workflow + dev dep.
- [ ] **No CI tooling for bundle size** — add a budget check (`bundlesize`, custom script, or `size-limit`) to CI.
- [ ] **`sharp@0.34.5` is pulled in by Next** — verify it's actually used or drop the optional install.
- [ ] **`@tailwindcss/postcss@4.3.3`** — verify the PostCSS config wires it correctly (Tailwind 4 setup differs from v3). Also confirm `lightningcss@1.32.0` integration, since Tailwind 4 uses it.
- [ ] **TypeScript version mismatch risk** — `typescript@5.9.3` is at the very edge of `typescript-eslint@8.65.0`'s supported range (`<6.1.0`); verify the matrix in CI matches.

---

## Notes for the executor

- **Visibility so far**: file summaries + full `.github/workflows/ci.yml` + full `pnpm-lock.yaml` + full `apps/web/app/error.tsx` + full `apps/web/public/brand/logo.svg` + full `LICENSE.md` + full `TASKS.md`.
- **Priority order**: Section 1 (Security, esp. error message disclosure in `error.tsx`) → Section 2 (Build & DevOps, esp. CI Postgres service) → Section 3 (Database) → Section 4 (Accessibility + Tailwind token audit) → Section 6 (Observability).
- **No code files were modified** — only this checklist was created/updated.
- The original conversation included a request to make a greeting "more casual" against a `show_greeting.py` file. That file is NOT part of this repo and was superseded — no action needed.
