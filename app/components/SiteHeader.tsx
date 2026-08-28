"use client"

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { figmaNodes } from '../data/figmaNodes'

export function SiteHeader() {
  const pathname = usePathname()
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)

  useEffect(() => {
    const updateHeader = () => setIsScrolled(window.scrollY > 20)
    updateHeader()
    window.addEventListener('scroll', updateHeader, { passive: true })
    return () => window.removeEventListener('scroll', updateHeader)
  }, [])

  return (
    <header className={`site-header ${isScrolled ? 'is-scrolled' : ''} ${isMenuOpen ? 'is-menu-open' : ''}`}>
      <Link className="brand" href="/">
        <img src="/logo.svg" alt="Logo de Lead At ULima" />
        <div className="brand-text-wrap">
          <strong className="brand-title">Lead At ULima</strong>
        </div>
      </Link>

      <button
        type="button"
        className="header-menu-toggle"
        aria-label={isMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
        aria-expanded={isMenuOpen}
        aria-controls="site-navigation"
        onClick={() => setIsMenuOpen((open) => !open)}
      >
        <span />
        <span />
        <span />
      </button>

      <div className="header-actions">
        <nav id="site-navigation" className="node-nav" aria-label="Secciones del sitio">
          {figmaNodes.map((node) => {
            const href = node.slug === 'inicio' ? '/' : `/${node.slug}`
            const isActive = href === '/' ? pathname === '/' : pathname?.startsWith(href)

            return (
              <Link key={node.id} href={href} className={isActive ? 'is-active' : undefined} onClick={() => setIsMenuOpen(false)}>
                {node.title}
              </Link>
            )
          })}
        </nav>

        <Link className="header-cta" href="/postular" onClick={() => setIsMenuOpen(false)}>
          Postular
        </Link>
      </div>
    </header>
  )
}
