/*
 * MijlAI UI — Visual AI Agent Workflow Builder
 * Copyright © 2026 Mhmod Nemr Alijla. All Rights Reserved.
 * Author:  Mhmod Nemr Alijla <contact@mhmodijla.com>
 * Site:    https://mhmodijla.com
 * License: Proprietary — see LICENSE.md
 * Fingerprint: mna-7f3a9c2e8b1d4f6a
 */

/**
 * Generates apps/web/public/build.json before `next dev` / `next build`
 * (wired via predev/prebuild hooks). The file is gitignored; middleware
 * imports it to serve X-Build-Id. Also runnable via `pnpm build:info`.
 */
import { execSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const FINGERPRINT = 'mna-7f3a9c2e8b1d4f6a';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = resolve(ROOT, 'apps/web/public/build.json');

function git(cmd: string, fallback: string): string {
  try {
    return execSync(cmd, {
      cwd: ROOT,
      stdio: ['ignore', 'pipe', 'ignore'],
    })
      .toString()
      .trim();
  } catch {
    console.warn(`[build-info] "${cmd}" failed; falling back to "${fallback}"`);
    return fallback;
  }
}

const sha = git('git rev-parse --short HEAD', 'unknown');
const branch = git('git rev-parse --abbrev-ref HEAD', 'unknown');
const dirty = git('git status --porcelain', 'unavailable') !== '';

const buildInfo = {
  name: 'mijlai-ui',
  product: 'MijlAI UI',
  author: 'Mhmod Nemr Alijla',
  email: 'contact@mhmodijla.com',
  site: 'https://mhmodijla.com',
  license: 'Proprietary',
  version: '0.1.0',
  buildId: `${Date.now().toString(36)}-${sha}`,
  gitSha: sha,
  gitBranch: branch,
  gitDirty: dirty,
  builtAt: new Date().toISOString(),
  fingerprint: FINGERPRINT,
};

mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, `${JSON.stringify(buildInfo, null, 2)}\n`, 'utf8');
console.log(`[build-info] ${buildInfo.product} buildId=${buildInfo.buildId} -> ${OUT}`);
