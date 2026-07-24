/*
 * MijlAI UI — Visual AI Agent Workflow Builder
 * Copyright © 2026 Mhmod Nemr Alijla. All Rights Reserved.
 * Author:  Mhmod Nemr Alijla <contact@mhmodijla.com>
 * Site:    https://mhmodijla.com
 * License: Proprietary — see LICENSE.md
 * Fingerprint: mna-7f3a9c2e8b1d4f6a
 */

import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const rawDemoPassword = process.env.DEMO_PASSWORD;
if (!rawDemoPassword) {
  throw new Error('[seed] DEMO_PASSWORD is not set. Add it to your .env (see .env.example).');
}
const DEMO_PASSWORD: string = rawDemoPassword;
declare const demoPassword: string;
if (!DEMO_PASSWORD) throw new Error('[seed] DEMO_PASSWORD is not set.');
const safeDemoPassword: string = DEMO_PASSWORD;

/**
 * Seeds an idempotent demo user + personal workspace so local development
 * has a known login before the full auth flows land in Phase 2.
 * Template seeding (Layer 8) extends this file in Phase 8.
 */
async function main(): Promise<void> {
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 12);

  const { user, workspace } = await prisma.$transaction(async (tx) => {
    const user = await tx.user.upsert({
      where: { email: 'demo@mijlai.dev' },
      update: {},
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
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => {
    void prisma.$disconnect();
  });
