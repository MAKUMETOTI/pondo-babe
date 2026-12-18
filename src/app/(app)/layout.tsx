import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'

import '@fontsource-variable/inter'
import '@fontsource-variable/playfair-display'
import '@fontsource/great-vibes/400.css'

import { AdminBar } from '@/components/AdminBar'
import { Footer } from '@/components/Footer'
import { Header } from '@/components/Header'
import { JsonLd } from '@/components/JsonLd'
import { LivePreviewListener } from '@/components/LivePreviewListener'
import { organizationSchema, websiteSchema } from '@/lib/schema'
import { siteConfig } from '@/lib/site'
import { Providers } from '@/providers'
import { InitTheme } from '@/providers/Theme/InitTheme'
import React from 'react'
import './globals.css'

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: 'PondoBabe | Clip-On Ponytails South Africa',
    template: '%s | PondoBabe',
  },
  description: siteConfig.description,
  applicationName: 'PondoBabe',
  alternates: { canonical: '/' },
  robots: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 },
  openGraph: {
    type: 'website',
    locale: 'en_ZA',
    siteName: 'PondoBabe',
    url: siteConfig.url,
    images: [{ url: '/og-image.jpg', width: 1200, height: 675, alt: 'PondoBabe clip-on ponytails' }],
  },
  twitter: { card: 'summary_large_image' },
  formatDetection: { telephone: false },
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f8efe7' },
    { media: '(prefers-color-scheme: dark)', color: '#1c120e' },
  ],
  width: 'device-width',
  initialScale: 1,
}

export default async function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-ZA" suppressHydrationWarning>
      <head>
        <InitTheme />
        <link href="/favicon.ico" rel="icon" sizes="32x32" />
        <link href="/favicon.svg" rel="icon" type="image/svg+xml" />
        <JsonLd data={[organizationSchema(), websiteSchema()]} />
      </head>
      <body>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
        >
          Skip to content
        </a>
        <Providers>
          <AdminBar />
          <LivePreviewListener />
          <Header />
          <main id="main">{children}</main>
          <Footer />
        </Providers>
      </body>
    </html>
  )
}
