/*
 * MijlAI UI — Visual AI Agent Workflow Builder
 * Copyright © 2026 Mhmod Nemr Alijla. All Rights Reserved.
 * Author:  Mhmod Nemr Alijla <contact@mhmodijla.com>
 * Site:    https://mhmodijla.com
 * License: Proprietary — see LICENSE.md
 * Fingerprint: mna-7f3a9c2e8b1d4f6a
 */

export interface StreamChunk {
  type: 'delta' | 'thinking' | 'done' | 'error';
  text?: string;
  usage?: { promptTokens: number; outputTokens: number };
  error?: string;
}

export interface ProviderMessage {
  role: 'user' | 'assistant' | 'system';
  content: string | ProviderContentPart[];
}

export interface ProviderContentPart {
  type: 'text' | 'image_url';
  text?: string;
  image_url?: { url: string; detail?: 'auto' | 'low' | 'high' };
}

export interface ProviderRequest {
  model: string;
  messages: ProviderMessage[];
  temperature?: number;
  max_tokens?: number;
  stream: true;
}

export interface ProviderInfo {
  id: string;
  name: string;
  models: ProviderModel[];
  configured: boolean;
}

export interface ProviderModel {
  id: string;
  name: string;
  vision: boolean;
  reasoning: boolean;
}

export type ProviderClient = {
  stream(request: ProviderRequest): AsyncGenerator<StreamChunk>;
};