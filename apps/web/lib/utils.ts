/*
 * MijlAI UI — Visual AI Agent Workflow Builder
 * Copyright © 2026 Mhmod Nemr Alijla. All Rights Reserved.
 * Author:  Mhmod Nemr Alijla <contact@mhmodijla.com>
 * Site:    https://mhmodijla.com
 * License: Proprietary — see LICENSE.md
 * Fingerprint: mna-7f3a9c2e8b1d4f6a
 */

import { clsx, type ClassValue } from 'clsx';

/**
 * Merge conditional class names. Tailwind v4's scanner resolves conflicts
 * at the utility layer, so clsx alone is sufficient here.
 */
export function cn(...inputs: ClassValue[]): string {
  return clsx(inputs);
}
