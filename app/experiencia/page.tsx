'use client'

import React, { useEffect, useState } from 'react'
import { HomeFooter } from '@/components/home/HomeFooter'
import { SectionHeading } from '@/components/SectionHeading'
import { ScrollReveal } from '@/components/ScrollReveal'
import { ExperienciaHero } from '@/components/experiencia/ExperienciaHero'
import { ExperienciaGrid } from '@/components/experiencia/ExperienciaGrid'
import type { ExperienciaItem } from '@/components/experiencia/ExperienciaCard'

export default function ExperienciaPage() {
  const [scrollY, setScrollY] = useState(0)
  const [experiencias, setExperiencias] = useState<ExperienciaItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const handleScroll = () => {
      setScrollY(window.scrollY)
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    fetch('/api/public/experiencias')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setExperiencias(data)
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  return (
    <article className="lead-page" data-node-id="12:2100">
      {/* ── 1. HERO SECTION (Parallax + Video Vertical + Glow) ── */}
      <ExperienciaHero scrollY={scrollY} />

      {/* ── 2. SECCIÓN DE HISTORIAS CON SCROLL REVEAL ── */}
      <section id="historias" className="section-gap">
        <ScrollReveal>
          <SectionHeading
            title="Historias que transforman"
            description="Conoce de cerca las vivencias y aprendizajes de nuestros miembros en el capítulo."
            center
          />
        </ScrollReveal>

        <div style={{ marginTop: '40px' }}>
          {loading ? (
            <div className="experiencias-loading">
              <div className="experiencias-loading-spinner" />
              <p>Cargando experiencias...</p>
            </div>
          ) : (
            <ExperienciaGrid experiencias={experiencias} />
          )}
        </div>
      </section>

      {/* ── 3. FOOTER GENERAL ── */}
      <HomeFooter />
    </article>
  )
}