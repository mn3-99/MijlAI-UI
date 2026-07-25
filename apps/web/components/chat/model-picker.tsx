/*
 * MijlAI UI — Visual AI Agent Workflow Builder
 * Copyright © 2026 Mhmod Nemr Alijla. All Rights Reserved.
 * Author:  Mhmod Nemr Alijla <contact@mhmodijla.com>
 * Site:    https://mhmodijla.com
 * License: Proprietary — see LICENSE.md
 * Fingerprint: mna-7f3a9c2e8b1d4f6a
 */

'use client';

import { Eye, Brain } from 'lucide-react';
import { useChatStore } from '@/stores/chat-store';

export function ModelPicker() {
  const { providers, provider, model, setProvider, setModel, fetchProviders } = useChatStore();

  if (providers.length === 0) {
    fetchProviders();
  }

  const configured = providers.filter((p) => p.configured);
  const currentProvider = providers.find((p) => p.id === provider);
  const models = currentProvider?.models ?? [];

  return (
    <div className="flex items-center gap-2">
      <select
        value={provider}
        onChange={(e) => {
          setProvider(e.target.value);
          const newProvider = providers.find((p) => p.id === e.target.value);
          if (newProvider?.models[0]) {
            setModel(newProvider.models[0].id);
          }
        }}
        className="h-8 rounded-md border border-input bg-field-900 px-2 text-xs text-ink-200 focus-visible:border-brand-500/60 focus-visible:outline-none"
      >
        {configured.map((p) => (
          <option key={p.id} value={p.id}>
            {p.name}
          </option>
        ))}
        {providers
          .filter((p) => !p.configured)
          .map((p) => (
            <option key={p.id} value={p.id} disabled>
              {p.name} (not configured)
            </option>
          ))}
      </select>

      <select
        value={model}
        onChange={(e) => setModel(e.target.value)}
        className="h-8 rounded-md border border-input bg-field-900 px-2 text-xs text-ink-200 focus-visible:border-brand-500/60 focus-visible:outline-none"
      >
        {models.map((m) => (
          <option key={m.id} value={m.id}>
            {m.name}
          </option>
        ))}
      </select>

      {currentProvider?.models.find((m) => m.id === model)?.vision ? (
        <span className="flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] text-state-thinking" title="Supports vision">
          <Eye className="h-3 w-3" />
        </span>
      ) : null}

      {currentProvider?.models.find((m) => m.id === model)?.reasoning ? (
        <span className="flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] text-state-attention" title="Supports reasoning">
          <Brain className="h-3 w-3" />
        </span>
      ) : null}
    </div>
  );
}