/*
 * MijlAI UI — Visual AI Agent Workflow Builder
 * Copyright © 2026 Mhmod Nemr Alijla. All Rights Reserved.
 * Author:  Mhmod Nemr Alijla <contact@mhmodijla.com>
 * Site:    https://mhmodijla.com
 * License: Proprietary — see LICENSE.md
 * Fingerprint: mna-7f3a9c2e8b1d4f6a
 */

import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

// Vitest does not read tsconfig paths; mirror the "@" alias from tsconfig.json.
// tsconfig uses "jsx": "preserve" (for Next's SWC), so esbuild would fall back
// to the classic React.createElement runtime — force the automatic runtime here.
export default defineConfig({
  esbuild: { jsx: 'automatic' },
  resolve: {
    alias: { '@': fileURLToPath(new URL('.', import.meta.url)) },
  },
  test: {
    coverage: {
      provider: 'v8',
      reporter: ['text', 'lcov'],
      include: ['lib/**', 'components/**', 'app/**'],
      exclude: [
        '**/node_modules/**',
        '**/.next/**',
        '**/next-env.d.ts',
        '**/*.test.{ts,tsx}',
        '**/*.spec.{ts,tsx}',
      ],
    },
  },
});
