/*
 * MijlAI UI — Visual AI Agent Workflow Builder
 * Copyright © 2026 Mhmod Nemr Alijla. All Rights Reserved.
 * Author:  Mhmod Nemr Alijla <contact@mhmodijla.com>
 * Site:    https://mhmodijla.com
 * License: Proprietary — see LICENSE.md
 * Fingerprint: mna-7f3a9c2e8b1d4f6a
 */

import { describe, expect, it } from 'vitest';

import { NodeDataSchema, WorkflowGraphSchema } from './workflow';

const validLlmNode = {
  id: 'node-1',
  type: 'llm',
  position: { x: 100, y: 100 },
  data: {
    type: 'llm',
    label: 'Draft reply',
    provider: 'openai',
    model: 'gpt-4o',
    credentialId: crypto.randomUUID(),
  },
} as const;

describe('WorkflowGraphSchema', () => {
  it('accepts a minimal valid graph and applies node defaults', () => {
    const parsed = WorkflowGraphSchema.parse({ nodes: [validLlmNode], edges: [] });

    expect(parsed.nodes).toHaveLength(1);
    expect(parsed.variables).toEqual({});
    const node = parsed.nodes[0];
    if (node?.data.type !== 'llm') throw new Error('expected llm node');
    expect(node.data.temperature).toBe(0.7);
    expect(node.data.maxTokens).toBe(2048);
    expect(node.data.stream).toBe(true);
  });

  it('rejects a node with an unknown data type', () => {
    const graph = {
      nodes: [
        {
          ...validLlmNode,
          data: { type: 'teleport', label: 'Nope' },
        },
      ],
      edges: [],
    };

    expect(() => WorkflowGraphSchema.parse(graph)).toThrow();
  });

  it('rejects an llm node whose credentialId is not a uuid', () => {
    const result = NodeDataSchema.safeParse({
      ...validLlmNode.data,
      credentialId: 'not-a-uuid',
    });

    expect(result.success).toBe(false);
  });
});
