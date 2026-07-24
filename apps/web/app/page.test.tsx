/*
 * MijlAI UI — Visual AI Agent Workflow Builder
 * Copyright © 2026 Mhmod Nemr Alijla. All Rights Reserved.
 * Author:  Mhmod Nemr Alijla <contact@mhmodijla.com>
 * Site:    https://mhmodijla.com
 * License: Proprietary — see LICENSE.md
 * Fingerprint: mna-7f3a9c2e8b1d4f6a
 */

import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import LandingPage from './page';

describe('LandingPage', () => {
  it('renders the hero, feature grid, and footer provenance line', () => {
    const html = renderToString(<LandingPage />);

    expect(html).toContain('Build AI agent workflows you can actually');
    expect(html).toContain('Visual canvas');
    expect(html).toContain('mhmodijla.com');
  });
});
