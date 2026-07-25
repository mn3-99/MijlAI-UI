/*
 * MijlAI UI — Visual AI Agent Workflow Builder
 * Copyright © 2026 Mhmod Nemr Alijla. All Rights Reserved.
 * Author:  Mhmod Nemr Alijla <contact@mhmodijla.com>
 * Site:    https://mhmodijla.com
 * License: Proprietary — see LICENSE.md
 * Fingerprint: mna-7f3a9c2e8b1d4f6a
 */

import type { ProviderRequest, StreamChunk } from './types';

export interface OpenAIClientOptions {
  baseURL: string;
  apiKey: string;
}

export function createOpenAICompatibleClient(options: OpenAIClientOptions) {
  async function* stream(request: ProviderRequest): AsyncGenerator<StreamChunk> {
    const response = await fetch(`${options.baseURL}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${options.apiKey}`,
      },
      body: JSON.stringify({
        model: request.model,
        messages: request.messages,
        temperature: request.temperature ?? 0.7,
        max_tokens: request.max_tokens ?? 4096,
        stream: true,
        stream_options: { include_usage: true },
      }),
    });

    if (!response.ok) {
      const body = await response.text();
      yield { type: 'error', error: `${response.status}: ${body.slice(0, 200)}` };
      return;
    }

    const reader = response.body?.getReader();
    if (!reader) {
      yield { type: 'error', error: 'No response body' };
      return;
    }

    const decoder = new TextDecoder();
    let buffer = '';

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() ?? '';

        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed || !trimmed.startsWith('data: ')) continue;
          const data = trimmed.slice(6);
          if (data === '[DONE]') continue;

          try {
            const parsed = JSON.parse(data);
            const choice = parsed.choices?.[0];
            const delta = choice?.delta;

            if (delta?.reasoning_content || delta?.reasoning) {
              yield {
                type: 'thinking',
                text: delta.reasoning_content ?? delta.reasoning,
              };
            }

            if (delta?.content) {
              yield { type: 'delta', text: delta.content };
            }

            if (parsed.usage) {
              yield {
                type: 'done',
                usage: {
                  promptTokens: parsed.usage.prompt_tokens,
                  outputTokens: parsed.usage.completion_tokens,
                },
              };
            }
          } catch {
            // Skip unparseable chunks
          }
        }
      }
    } finally {
      reader.releaseLock();
    }
  }

  return { stream };
}