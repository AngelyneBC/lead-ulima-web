"use client"

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { figmaNodes } from '../data/figmaNodes'

export function SiteHeader() {
  const pathname = usePathname()

  return (
    <header className="site-header">
      <Link className="brand" href="/">
        <img src="/logo.svg" alt="Logo de Lead At ULima" />
        <div className="brand-text-wrap">
          <strong className="brand-title">Lead At ULima</strong>
          <span className="brand-subtitle">Capítulo Universidad de Lima</span>
        </div>
      </Link>

      <div className="header-actions">
        <nav className="node-nav" aria-label="Secciones del sitio">
          {figmaNodes.map((node) => {
            const href = node.slug === 'inicio' ? '/' : `/${node.slug}`
            const isActive = href === '/' ? pathname === '/' : pathname?.startsWith(href)

            return (
              <Link key={node.id} href={href} className={isActive ? 'is-active' : undefined}>
                {node.title}
              </Link>
            )
          })}
        </nav>

        <Link className="header-cta" href="/contacto">
          Postular
        </Link>
      </div>
    </header>
  )
}