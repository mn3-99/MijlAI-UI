/*
 * MijlAI UI — Visual AI Agent Workflow Builder
 * Copyright © 2026 Mhmod Nemr Alijla. All Rights Reserved.
 * Author:  Mhmod Nemr Alijla <contact@mhmodijla.com>
 * Site:    https://mhmodijla.com
 * License: Proprietary — see LICENSE.md
 * Fingerprint: mna-7f3a9c2e8b1d4f6a
 */

import { z } from 'zod';

export const NodePositionSchema = z.object({
  x: z.number(),
  y: z.number(),
});

export const BaseNodeDataSchema = z.object({
  label: z.string().min(1).max(100),
  notes: z.string().optional(),
  disabled: z.boolean().default(false),
});

export const LLMNodeDataSchema = BaseNodeDataSchema.extend({
  type: z.literal('llm'),
  provider: z.enum(['openai', 'anthropic', 'google', 'mistral', 'azure']),
  model: z.string(), // e.g. 'gpt-4o', 'claude-sonnet-4-5'
  systemPrompt: z.string().default(''),
  userPrompt: z.string().default(''), // Supports {{variable}} interpolation
  temperature: z.number().min(0).max(2).default(0.7),
  maxTokens: z.number().int().positive().default(2048),
  topP: z.number().min(0).max(1).default(1),
  stopSequences: z.array(z.string()).default([]),
  responseFormat: z.enum(['text', 'json']).default('text'),
  credentialId: z.string().uuid(),
  stream: z.boolean().default(true),
});

export const AgentNodeDataSchema = BaseNodeDataSchema.extend({
  type: z.literal('agent'),
  llmNodeId: z.string(), // References an LLM node in the workflow
  tools: z.array(z.string()), // References Tool nodes
  memoryNodeId: z.string().optional(), // References a Memory node
  systemPrompt: z.string(),
  maxIterations: z.number().int().positive().default(10),
  returnIntermediateSteps: z.boolean().default(false),
});

export const ToolNodeDataSchema = BaseNodeDataSchema.extend({
  type: z.literal('tool'),
  toolType: z.enum([
    'web_search',
    'http_request',
    'code_interpreter',
    'file_read',
    'file_write',
    'calculator',
    'datetime',
    'custom_webhook',
    'sql_query',
    'vector_search',
    'send_email',
  ]),
  config: z.record(z.unknown()), // Tool-specific config
  credentialId: z.string().uuid().optional(),
});

export const MemoryNodeDataSchema = BaseNodeDataSchema.extend({
  type: z.literal('memory'),
  memoryType: z.enum(['buffer', 'window', 'summary', 'vector']),
  windowSize: z.number().int().positive().optional(),
  maxTokens: z.number().int().positive().default(2000),
  summaryPrompt: z.string().optional(),
});

export const PromptNodeDataSchema = BaseNodeDataSchema.extend({
  type: z.literal('prompt'),
  template: z.string(), // Handlebars-style: {{var}}
  inputVariables: z.array(z.string()),
});

export const InputNodeDataSchema = BaseNodeDataSchema.extend({
  type: z.literal('input'),
  schema: z.record(z.unknown()), // JSON Schema for input
  defaultValue: z.unknown().optional(),
});

export const OutputNodeDataSchema = BaseNodeDataSchema.extend({
  type: z.literal('output'),
  format: z.enum(['json', 'text', 'markdown']),
  includeMetadata: z.boolean().default(false),
});

export const ConditionNodeDataSchema = BaseNodeDataSchema.extend({
  type: z.literal('condition'),
  expression: z.string(), // JS expression, sandboxed
  // Has 2 output handles: 'true' and 'false'
});

export const LoopNodeDataSchema = BaseNodeDataSchema.extend({
  type: z.literal('loop'),
  loopType: z.enum(['forEach', 'while', 'times']),
  iteratorExpression: z.string(),
  maxIterations: z.number().int().positive().default(100),
});

export const HttpRequestNodeDataSchema = BaseNodeDataSchema.extend({
  type: z.literal('http_request'),
  method: z.enum(['GET', 'POST', 'PUT', 'PATCH', 'DELETE']),
  url: z.string().url(),
  headers: z.record(z.string()).default({}),
  body: z.unknown().optional(),
  timeout: z.number().int().positive().default(30000),
  retryCount: z.number().int().min(0).max(5).default(0),
});

export const CodeNodeDataSchema = BaseNodeDataSchema.extend({
  type: z.literal('code'),
  language: z.enum(['javascript', 'python']).default('javascript'),
  source: z.string(), // User-written code
  inputSchema: z.record(z.unknown()).default({}),
  outputSchema: z.record(z.unknown()).default({}),
});

export const KnowledgeRetrievalNodeDataSchema = BaseNodeDataSchema.extend({
  type: z.literal('knowledge_retrieval'),
  knowledgeBaseId: z.string().uuid(),
  query: z.string(),
  topK: z.number().int().positive().default(5),
  minScore: z.number().min(0).max(1).default(0.7),
});

export const NodeDataSchema = z.discriminatedUnion('type', [
  LLMNodeDataSchema,
  AgentNodeDataSchema,
  ToolNodeDataSchema,
  MemoryNodeDataSchema,
  PromptNodeDataSchema,
  InputNodeDataSchema,
  OutputNodeDataSchema,
  ConditionNodeDataSchema,
  LoopNodeDataSchema,
  HttpRequestNodeDataSchema,
  CodeNodeDataSchema,
  KnowledgeRetrievalNodeDataSchema,
]);

export const WorkflowNodeSchema = z.object({
  id: z.string(),
  type: z.string(), // Maps to React Flow node type
  position: NodePositionSchema,
  data: NodeDataSchema,
});

export const WorkflowEdgeSchema = z.object({
  id: z.string(),
  source: z.string(),
  target: z.string(),
  sourceHandle: z.string().nullable().optional(),
  targetHandle: z.string().nullable().optional(),
  data: z
    .object({
      label: z.string().optional(),
      condition: z.enum(['true', 'false']).optional(),
    })
    .optional(),
});

export const WorkflowGraphSchema = z.object({
  nodes: z.array(WorkflowNodeSchema),
  edges: z.array(WorkflowEdgeSchema),
  variables: z.record(z.unknown()).default({}), // Workflow-level variables
});

export type WorkflowGraph = z.infer<typeof WorkflowGraphSchema>;
export type WorkflowNode = z.infer<typeof WorkflowNodeSchema>;
export type WorkflowEdge = z.infer<typeof WorkflowEdgeSchema>;
export type NodeData = z.infer<typeof NodeDataSchema>;
export type NodeType = NodeData['type'];
