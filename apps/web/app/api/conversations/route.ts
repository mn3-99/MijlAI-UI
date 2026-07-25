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

export async function GET(request: Request): Promise<NextResponse> {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  const url = new URL(request.url);
  const q = url.searchParams.get('q');

  const conversations = await prisma.conversation.findMany({
    where: {
      userId: session.user.id,
      ...(q ? { title: { contains: q, mode: 'insensitive' } } : {}),
    },
    orderBy: { updatedAt: 'desc' },
    take: 50,
    include: {
      _count: { select: { messages: true } },
    },
  });

  return NextResponse.json(conversations);
}

export async function POST(_request: Request): Promise<NextResponse> {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  const conversation = await prisma.conversation.create({
    data: {
      userId: session.user.id,
      title: 'New conversation',
      provider: 'openai',
      model: 'gpt-4o-mini',
    },
  });

  return NextResponse.json(conversation, { status: 201 });
}