/*
 * MijlAI UI — Visual AI Agent Workflow Builder
 * Copyright © 2026 Mhmod Nemr Alijla. All Rights Reserved.
 * Author:  Mhmod Nemr Alijla <contact@mhmodijla.com>
 * Site:    https://mhmodijla.com
 * License: Proprietary — see LICENSE.md
 * Fingerprint: mna-7f3a9c2e8b1d4f6a
 */

import type { ProviderClient, ProviderInfo, ProviderModel } from './types';
import { createOpenAICompatibleClient } from './openai-compatible';

const ALL_MODELS = {
  openai: [
    { id: 'gpt-4o', name: 'GPT-4o', vision: true, reasoning: false },
    { id: 'gpt-4o-mini', name: 'GPT-4o Mini', vision: true, reasoning: false },
    { id: 'o3-mini', name: 'o3 Mini', vision: false, reasoning: true },
  ] satisfies ProviderModel[],
  deepseek: [
    { id: 'deepseek-chat', name: 'DeepSeek Chat', vision: false, reasoning: false },
    { id: 'deepseek-reasoner', name: 'DeepSeek Reasoner', vision: false, reasoning: true },
  ] satisfies ProviderModel[],
  groq: [
    { id: 'llama-3.3-70b-versatile', name: 'Llama 3.3 70B', vision: false, reasoning: false },
    { id: 'deepseek-r1-distill-llama-70b', name: 'DeepSeek R1 70B', vision: false, reasoning: true },
  ] satisfies ProviderModel[],
  ollama: [
    { id: 'llama3.2', name: 'Llama 3.2', vision: false, reasoning: false },
  ] satisfies ProviderModel[],
};

export function listProviders(): ProviderInfo[] {
  return [
    {
      id: 'openai',
      name: 'OpenAI',
      models: ALL_MODELS.openai,
      configured: Boolean(process.env.OPENAI_API_KEY),
    },
    {
      id: 'deepseek',
      name: 'DeepSeek',
      models: ALL_MODELS.deepseek,
      configured: Boolean(process.env.DEEPSEEK_API_KEY),
    },
    {
      id: 'groq',
      name: 'Groq',
      models: ALL_MODELS.groq,
      configured: Boolean(process.env.GROQ_API_KEY),
    },
    {
      id: 'ollama',
      name: 'Ollama (Local)',
      models: ALL_MODELS.ollama,
      configured: Boolean(process.env.OLLAMA_BASE_URL),
    },
  ];
}

export function resolveProvider(provider: string, _model: string): ProviderClient | null {
  switch (provider) {
    case 'openai':
      if (!process.env.OPENAI_API_KEY) return null;
      return createOpenAICompatibleClient({
        baseURL: 'https://api.openai.com/v1',
        apiKey: process.env.OPENAI_API_KEY,
      });
    case 'deepseek':
      if (!process.env.DEEPSEEK_API_KEY) return null;
      return createOpenAICompatibleClient({
        baseURL: 'https://api.deepseek.com/v1',
        apiKey: process.env.DEEPSEEK_API_KEY,
      });
    case 'groq':
      if (!process.env.GROQ_API_KEY) return null;
      return createOpenAICompatibleClient({
        baseURL: 'https://api.groq.com/openai/v1',
        apiKey: process.env.GROQ_API_KEY,
      });
    case 'ollama':
      if (!process.env.OLLAMA_BASE_URL) return null;
      return createOpenAICompatibleClient({
        baseURL: `${process.env.OLLAMA_BASE_URL}/v1`,
        apiKey: 'ollama',
      });
    default:
      return null;
  }
}

export function getDefaultModel(provider: string): string {
  const defaults: Record<string, string> = {
    openai: 'gpt-4o-mini',
    deepseek: 'deepseek-chat',
    groq: 'llama-3.3-70b-versatile',
    ollama: 'llama3.2',
  };
  return defaults[provider] ?? '';
}

export function modelSupportsVision(provider: string, model: string): boolean {
  const models = ALL_MODELS[provider as keyof typeof ALL_MODELS];
  if (!models) return false;
  return models.find((m) => m.id === model)?.vision ?? false;
}