/*
 * MijlAI UI — Visual AI Agent Workflow Builder
 * Copyright © 2026 Mhmod Nemr Alijla. All Rights Reserved.
 * Author:  Mhmod Nemr Alijla <contact@mhmodijla.com>
 * Site:    https://mhmodijla.com
 * License: Proprietary — see LICENSE.md
 * Fingerprint: mna-7f3a9c2e8b1d4f6a
 */

import { NextResponse, type NextRequest } from 'next/server';

import buildInfo from './public/build.json';

const FINGERPRINT = 'mna-7f3a9c2e8b1d4f6a';

/**
 * Stamps brand provenance headers on every response. Runs at the edge; keep
 * it dependency-free beyond the generated build manifest.
 */
export function middleware(_request: NextRequest): NextResponse {
  const response = NextResponse.next();
  response.headers.set('X-Powered-By', `MijlAI UI/${buildInfo.version} (${FINGERPRINT})`);
  response.headers.set('X-Author', 'Mhmod Nemr Alijla');
  response.headers.set('X-Site', 'https://mhmodijla.com');
  response.headers.set('X-License', 'Proprietary');
  response.headers.set('X-Build-Id', buildInfo.buildId);
  return response;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|brand/).*)'],
};
