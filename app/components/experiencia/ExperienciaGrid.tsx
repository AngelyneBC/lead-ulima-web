import React from 'react'
import { ScrollReveal } from '@/components/ScrollReveal'
import { ExperienciaCard, type ExperienciaItem } from './ExperienciaCard'

interface ExperienciaGridProps {
  experiencias: ExperienciaItem[]
}

export function ExperienciaGrid({ experiencias }: ExperienciaGridProps) {
  if (experiencias.length === 0) {
    return (
      <div className="experiencias-empty">
        <p>Próximamente compartiremos nuestras experiencias.</p>
      </div>
    )
  }

  return (
    <div className="experiencias-grid">
      {experiencias.map((item, index) => (
        <ScrollReveal key={item.id} delayMs={index * 100}>
          <ExperienciaCard experiencia={item} />
        </ScrollReveal>
      ))}
    </div>
  )
}
