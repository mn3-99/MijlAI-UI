/*
 * MijlAI UI — Visual AI Agent Workflow Builder
 * Copyright © 2026 Mhmod Nemr Alijla. All Rights Reserved.
 * Author:  Mhmod Nemr Alijla <contact@mhmodijla.com>
 * Site:    https://mhmodijla.com
 * License: Proprietary — see LICENSE.md
 * Fingerprint: mna-7f3a9c2e8b1d4f6a
 */

import type { Metadata, Viewport } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import type { ReactNode } from 'react';

import { AuthProvider } from '@/components/auth/auth-provider';
import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });
const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.APP_URL ?? 'http://localhost:3000'),
  title: {
    default: 'MijlAI UI — Visual AI Agent Workflow Builder',
    template: '%s · MijlAI UI',
  },
  description:
    'MijlAI UI is a visual builder for production AI agents by Mhmod Nemr Alijla (mhmodijla.com). Design, run, and observe agent workflows on a streaming canvas — 12+ node types, multi-tenant, self-hostable.',
  applicationName: 'MijlAI UI',
  generator: 'MijlAI UI v0.1.0',
  authors: [{ name: 'Mhmod Nemr Alijla', url: 'https://mhmodijla.com' }],
  creator: 'Mhmod Nemr Alijla',
  publisher: 'Mhmod Nemr Alijla',
  keywords: ['AI agents', 'workflow builder', 'LLM orchestration', 'agent canvas', 'MijlAI'],
  icons: { icon: [{ url: '/brand/logo.svg', type: 'image/svg+xml' }] },
  openGraph: {
    title: 'MijlAI UI',
    description:
      'MijlAI UI is a visual builder for production AI agents by Mhmod Nemr Alijla.',
    type: 'website',
    siteName: 'MijlAI UI',
    url: 'https://mhmodijla.com',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'MijlAI UI',
    description:
      'MijlAI UI is a visual builder for production AI agents by Mhmod Nemr Alijla.',
  },
  robots: { index: true, follow: true },
  other: { 'af-fingerprint': 'mna-7f3a9c2e8b1d4f6a', 'og:author': 'Mhmod Nemr Alijla' },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#09090b' },
  ],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${inter.variable} ${jetbrainsMono.variable} bg-background font-sans text-[15px] leading-relaxed text-foreground antialiased`}
      >
        <AuthProvider>
          {/* React 19 hoists these rel links into <head> */}
          <link rel="author" href="https://mhmodijla.com" />
          <link rel="license" href="https://mhmodijla.com/license" />
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
