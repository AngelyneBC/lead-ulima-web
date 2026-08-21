import React from 'react'
import type { Metadata } from 'next'
import { SiteShell } from '@/components/SiteShell'
import '@/styles/index.css'
import '@/styles/App.css'
import '@/styles/Admin.css'

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://leadulima.com'),
  title: {
    default: 'Lead Ulima',
    template: '%s | Lead Ulima',
  },
  description:
    'Lead Ulima impulsa liderazgo, innovacion e impacto social en la Universidad de Lima con eventos, formacion y una comunidad estudiantil activa.',
  keywords: [
    'Lead Ulima',
    'Universidad de Lima',
    'liderazgo estudiantil',
    'innovacion',
    'impacto social',
    'eventos universitarios',
    'comunidad estudiantil',
    'emprendimiento',
  ],
  applicationName: 'Lead Ulima',
  icons: {
    icon: '/logo.svg',
    shortcut: '/favicon.svg',
    apple: '/logo.svg',
  },
  openGraph: {
    title: 'Lead Ulima',
    description:
      'Comunidad universitaria que forma lideres con proposito, excelencia e impacto.',
    type: 'website',
    locale: 'es_PE',
    images: [
      {
        url: '/logo.svg',
        alt: 'Logo de Lead Ulima',
      },
    ],
  },
  twitter: {
    card: 'summary',
    title: 'Lead Ulima',
    description:
      'Liderazgo, innovacion e impacto social desde la Universidad de Lima.',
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
