import React from 'react'

export interface ExperienciaItem {
  id: number
  slug: string
  titulo: string
  tipo: string
  fecha: string
  resumen: string
  contenido?: string
  imagen_principal?: string | null
  video_url?: string | null
  publicado?: boolean
  orden?: number
}

interface ExperienciaCardProps {
  experiencia: ExperienciaItem
}

export function ExperienciaCard({ experiencia }: ExperienciaCardProps) {
  const fechaFormatted = (() => {
    try {
      const d = new Date(experiencia.fecha)
      return d.toLocaleDateString('es-PE', { year: 'numeric', month: 'short', day: 'numeric' })
    } catch {
      return experiencia.fecha
    }
  })()

  return (
    <a href={`/experiencia/${experiencia.slug}`} className="experiencia-card-link">
      <article className="experiencia-card">
        {experiencia.imagen_principal && (
          <div className="experiencia-card-img">
            <img
              src={experiencia.imagen_principal}
              alt={experiencia.titulo}
              loading="lazy"
            />
            <div className="experiencia-card-img-overlay" />
          </div>
        )}
        <div className="experiencia-card-body">
          <div className="experiencia-card-meta">
            <span className="experiencia-card-tag">{experiencia.tipo}</span>
            <span className="experiencia-card-date">{fechaFormatted}</span>
          </div>
          <h3 className="experiencia-card-title">{experiencia.titulo}</h3>
          <p className="experiencia-card-desc">{experiencia.resumen}</p>
          <div className="experiencia-card-footer">
            <span className="experiencia-card-read-more">
              Leer más
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </span>
          </div>
        </div>
      </article>
    </a>
  )
}
