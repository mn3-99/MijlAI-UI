/*
 * MijlAI UI — Visual AI Agent Workflow Builder
 * Copyright © 2026 Mhmod Nemr Alijla. All Rights Reserved.
 * Author:  Mhmod Nemr Alijla <contact@mhmodijla.com>
 * Site:    https://mhmodijla.com
 * License: Proprietary — see LICENSE.md
 * Fingerprint: mna-7f3a9c2e8b1d4f6a
 */

export interface ChatAttachmentPayload {
  name: string;
  mimeType: string;
  size: number;
  kind: 'image' | 'pdf' | 'text';
  textContent?: string;
  dataUrl?: string;
}

export interface ChatRequestPayload {
  conversationId?: string;
  provider: string;
  model: string;
  message: string;
  systemPrompt?: string;
  temperature?: number;
  attachments?: ChatAttachmentPayload[];
}

export type ChatEventName = 'meta' | 'delta' | 'thinking' | 'done' | 'error';

export interface ChatEvent {
  event: ChatEventName;
  data: Record<string, unknown>;
}