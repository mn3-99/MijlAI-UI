/*
 * MijlAI UI — Visual AI Agent Workflow Builder
 * Copyright © 2026 Mhmod Nemr Alijla. All Rights Reserved.
 * Author:  Mhmod Nemr Alijla <contact@mhmodijla.com>
 * Site:    https://mhmodijla.com
 * License: Proprietary — see LICENSE.md
 * Fingerprint: mna-7f3a9c2e8b1d4f6a
 */

import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Middleware sets the branded X-Powered-By; stop Next from overwriting it.
  poweredByHeader: false,
  // The /404 and /_error fallbacks prerender through a path where the image
  // optimizer cannot run (Next 15.5). The app only ships an SVG logo, which
  // is never optimized anyway — bypass optimization globally.
  images: { unoptimized: true },
  transpilePackages: ['@mijlai/shared', '@mijlai/db'],
  // pdfjs-dist ships raw .mjs workers that must load from node_modules at
  // runtime — keep it out of the server bundle.
  serverExternalPackages: ['pdfjs-dist'],
  // Lint runs as `pnpm lint` (flat config) in CI; `next build`'s legacy
  // detector cannot see the flat-config plugin and warns falsely.
  eslint: { ignoreDuringBuilds: true },
};

export default nextConfig;
