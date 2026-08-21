import React from 'react'
import type { Metadata } from 'next'
import { SiteShell } from '@/components/SiteShell'
import '@/styles/index.css'
import '@/styles/App.css'
import '@/styles/Admin.css'

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://leadulima.com'),
  title: {
    default: 'Lead @ Ulima',
    template: '%s | Lead @ Ulima',
  },
  description:
    'Lead at Ulima impulsa liderazgo, innovación e impacto social en la Universidad de Lima con eventos, formación y una comunidad estudiantil activa.',
  keywords: [
    'Lead at Ulima',
    'Lead @ Ulima',
    'Lead Ulima',
    'Universidad de Lima',
    'liderazgo estudiantil',
    'innovacion',
    'impacto social',
    'eventos universitarios',
    'comunidad estudiantil',
    'emprendimiento',
  ],
  applicationName: 'Lead @ Ulima',
  icons: {
    icon: '/logo.svg',
    shortcut: '/favicon.svg',
    apple: '/logo.svg',
  },
  openGraph: {
    title: 'Lead @ Ulima',
    description:
      'Comunidad universitaria que forma líderes con propósito, excelencia e impacto.',
    type: 'website',
    locale: 'es_PE',
    images: [
      {
        url: '/logo.svg',
        alt: 'Logo de Lead @ Ulima',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Lead @ Ulima',
    description:
      'Comunidad universitaria que forma líderes con propósito, excelencia e impacto.',
    images: ['/logo.svg'],
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <head>
        <meta charSet="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      </head>
      <body>
        <SiteShell>{children}</SiteShell>
      </body>
    </html>
  )
}
