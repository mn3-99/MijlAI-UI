/*
 * MijlAI UI — Visual AI Agent Workflow Builder
 * Copyright © 2026 Mhmod Nemr Alijla. All Rights Reserved.
 * Author:  Mhmod Nemr Alijla <contact@mhmodijla.com>
 * Site:    https://mhmodijla.com
 * License: Proprietary — see LICENSE.md
 * Fingerprint: mna-7f3a9c2e8b1d4f6a
 */

import { randomBytes } from 'node:crypto';

import { Prisma, PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

// When DEMO_PASSWORD is unset, generate a random one for local development
// and print it once below (nothing is committed). Set DEMO_PASSWORD in .env
// to keep a stable login across re-seeds.
const GENERATED_PASSWORD = !process.env.DEMO_PASSWORD;
const DEMO_PASSWORD = process.env.DEMO_PASSWORD ?? randomBytes(9).toString('base64url');

/**
 * Seeds an idempotent demo user + personal workspace so local development
 * has a known login before the full auth flows land in Phase 2.
 * Template seeding (Layer 8) extends this file in Phase 8.
 */
async function main(): Promise<void> {
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 12);

  const { user, workspace } = await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
    const user = await tx.user.upsert({
      where: { email: 'demo@mijlai.dev' },
      update: { passwordHash },
      create: {
        email: 'demo@mijlai.dev',
        name: 'Demo User',
        passwordHash,
        emailVerified: new Date(),
      },
    });

    const workspace = await tx.workspace.upsert({
      where: { slug: 'demo' },
      update: {},
      create: { name: 'Demo Workspace', slug: 'demo', ownerId: user.id },
    });

    await tx.membership.upsert({
      where: { userId_workspaceId: { userId: user.id, workspaceId: workspace.id } },
      update: {},
      create: { userId: user.id, workspaceId: workspace.id, role: 'OWNER' },
    });

    return { user, workspace } as const;
  });

  console.log(`Seeded demo user ${user.email} in workspace ${workspace.slug}`);
  if (GENERATED_PASSWORD) {
    console.log(`[seed] DEMO_PASSWORD was not set — generated one for local dev: ${DEMO_PASSWORD}`);
    console.log('[seed] Set DEMO_PASSWORD in your .env to keep the same login across re-seeds.');
  }
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
