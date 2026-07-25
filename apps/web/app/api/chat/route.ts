/*
 * MijlAI UI — Visual AI Agent Workflow Builder
 * Copyright © 2026 Mhmod Nemr Alijla. All Rights Reserved.
 * Author:  Mhmod Nemr Alijla <contact@mhmodijla.com>
 * Site:    https://mhmodijla.com
 * License: Proprietary — see LICENSE.md
 * Fingerprint: mna-7f3a9c2e8b1d4f6a
 */

import { NextResponse } from 'next/server';

import { auth } from '@/lib/auth';
import { prisma } from '@/lib/server/db';
import {
  modelSupportsVision,
  resolveProvider,
} from '@/lib/server/llm/providers';
import type { ProviderContentPart, ProviderMessage } from '@/lib/server/llm/types';
import type { ChatAttachmentPayload, ChatRequestPayload } from '@/lib/chat/protocol';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 300;

const encoder = new TextEncoder();

function sendSSE(controller: ReadableStreamDefaultController<Uint8Array>, event: string, data: unknown): void {
  controller.enqueue(encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`));
}

function buildTitle(message: string): string {
  return message.slice(0, 60) + (message.length > 60 ? '...' : '');
}

function buildMessages(
  history: Array<{ role: string; content: string; reasoning?: string | null }>,
  userMessage: string,
  systemPrompt?: string,
  attachments?: ChatAttachmentPayload[],
): ProviderMessage[] {
  const messages: ProviderMessage[] = [];

  if (systemPrompt) {
    messages.push({ role: 'system', content: systemPrompt });
  }

  for (const msg of history) {
    if (msg.role === 'USER') {
      messages.push({ role: 'user', content: msg.content });
    } else if (msg.role === 'ASSISTANT') {
      messages.push({ role: 'assistant', content: msg.content });
    }
  }

  if (attachments?.length) {
    const parts: ProviderContentPart[] = [{ type: 'text', text: userMessage }];
    for (const att of attachments) {
      if (att.kind === 'image' && att.dataUrl) {
        parts.push({
          type: 'image_url',
          image_url: { url: att.dataUrl, detail: 'auto' },
        });
      }
    }
    messages.push({ role: 'user', content: parts });
  } else {
    messages.push({ role: 'user', content: userMessage });
  }

  return messages;
}

export async function POST(request: Request): Promise<Response> {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  let body: ChatRequestPayload;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ message: 'Invalid JSON body' }, { status: 400 });
  }

  const { conversationId, provider, model, message, systemPrompt, temperature, attachments } = body;

  if (!message?.trim()) {
    return NextResponse.json({ message: 'Message is required' }, { status: 400 });
  }

  const providerClient = resolveProvider(provider, model);
  if (!providerClient) {
    return NextResponse.json(
      { message: `Provider "${provider}" is not configured` },
      { status: 503 },
    );
  }

  if (attachments?.some((a) => a.kind === 'image') && !modelSupportsVision(provider, model)) {
    return NextResponse.json(
      { message: `Model "${model}" does not support vision` },
      { status: 422 },
    );
  }

  let conversation = conversationId
    ? await prisma.conversation.findUnique({
        where: { id: conversationId },
        include: {
          messages: {
            orderBy: { createdAt: 'asc' },
            take: 50,
            include: { attachments: true },
          },
        },
      })
    : null;

  if (!conversation) {
    conversation = await prisma.conversation.create({
      data: {
        userId: session.user.id,
        title: buildTitle(message),
        provider,
        model,
      },
      include: {
        messages: {
          orderBy: { createdAt: 'asc' },
          take: 50,
          include: { attachments: true },
        },
      },
    });
  }

  const userMsg = await prisma.chatMessage.create({
    data: {
      conversationId: conversation.id,
      role: 'USER',
      content: message,
      attachments: attachments?.length
        ? {
            create: attachments.map((a) => ({
              name: a.name,
              mimeType: a.mimeType,
              size: a.size,
              kind: a.kind,
              textContent: a.textContent,
            })),
          }
        : undefined,
    },
  });

  const history = conversation.messages;
  const messages = buildMessages(history, message, systemPrompt, attachments);

  const stream = new ReadableStream({
    async start(controller) {
      let fullContent = '';
      let fullReasoning = '';
      let usage: { promptTokens: number; outputTokens: number } | undefined;

      sendSSE(controller, 'meta', {
        conversationId: conversation!.id,
        model,
        provider,
        messageId: userMsg.id,
      });

      try {
        for await (const chunk of providerClient!.stream({
          model,
          messages,
          temperature: temperature ?? 0.7,
          stream: true,
        })) {
          if (chunk.type === 'delta' && chunk.text) {
            fullContent += chunk.text;
            sendSSE(controller, 'delta', { text: chunk.text });
          } else if (chunk.type === 'thinking' && chunk.text) {
            fullReasoning += chunk.text;
            sendSSE(controller, 'thinking', { text: chunk.text });
          } else if (chunk.type === 'done') {
            usage = chunk.usage;
          } else if (chunk.type === 'error') {
            sendSSE(controller, 'error', { message: chunk.error });
          }
        }

        await prisma.chatMessage.create({
          data: {
            conversationId: conversation!.id,
            role: 'ASSISTANT',
            content: fullContent,
            reasoning: fullReasoning || null,
            model,
            promptTokens: usage?.promptTokens,
            outputTokens: usage?.outputTokens,
          },
        });

        sendSSE(controller, 'done', { conversationId: conversation!.id, usage });
      } catch (err) {
        if (fullContent) {
          await prisma.chatMessage.create({
            data: {
              conversationId: conversation!.id,
              role: 'ASSISTANT',
              content: fullContent + '\n\n[Stream interrupted]',
              reasoning: fullReasoning || null,
              model,
            },
          });
        }
        sendSSE(controller, 'error', {
          message: err instanceof Error ? err.message : 'Stream error',
        });
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
    },
  });
}