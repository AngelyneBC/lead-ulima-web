"use client"

import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { PageIntro } from '@/components/PageIntro'
import { HomeFooter } from '@/components/home/HomeFooter'
import { FaLightbulb, FaPeopleGroup, FaRocket } from 'react-icons/fa6'

type PilarApi = {
  id: number
  title: string
  description: string
  icon?: string | null
}

type Pilar = {
  label: string
  title: string
  description: string
  bullets: string[]
  icon: ReactNode
}

const fallbackPilares: Pilar[] = [
  {
    label: 'Aprendizaje Continuo',
    title: 'LEAD Academia',
    description: 'Insertar Texto',
    bullets: ['Texto', 'Texto', 'Texto', 'Texto'],
    icon: <FaLightbulb aria-hidden="true" />,
  },
  {
    label: 'Transformacion Personal',
    title: 'Liderazgo',
    description: 'Insertar Texto',
    bullets: ['Texto', 'Texto', 'Texto', 'Texto'],
    icon: <FaPeopleGroup aria-hidden="true" />,
  },
  {
    label: 'Mentalidad de Crecimiento',
    title: 'Excelencia Femenina',
    description: 'Insertar Texto',
    bullets: ['Texto', 'Texto', 'Texto', 'Texto'],
    icon: <FaRocket aria-hidden="true" />,
  },
]

export default function Page() {
  const [pillarsData, setPillarsData] = useState<PilarApi[]>([])
  const [isMobile, setIsMobile] = useState(false)
  const [expandedIndex, setExpandedIndex] = useState<number | null>(0)

  useEffect(() => {
    let active = true
    fetch('/api/public/pillars')
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (active && Array.isArray(data)) setPillarsData(data)
      })
      .catch(() => {
        if (active) setPillarsData([])
      })

    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth <= 720)
    checkMobile()
    window.addEventListener('resize', checkMobile)
    return () => window.removeEventListener('resize', checkMobile)
  }, [])

  const pilares = useMemo(() => {
    if (pillarsData.length === 0) return fallbackPilares

    return pillarsData.map((item, index) => ({
      label: `Pilar ${index + 1}`,
      title: item.title,
      description: item.description,
      bullets: ['Planificacion', 'Formacion', 'Mentoria', 'Impacto'],
      icon:
        index % 3 === 0 ? (
          <FaLightbulb aria-hidden="true" />
        ) : index % 3 === 1 ? (
          <FaPeopleGroup aria-hidden="true" />
        ) : (
          <FaRocket aria-hidden="true" />
        ),
    }))
  }, [pillarsData])

  return (
    <article className="lead-page" data-node-id="12:1640">
      <PageIntro
        title="Nuestros Pilares"
        description="Los fundamentos que sostienen nuestra filosofia de desarrollo integral."
      >
        <span className="pilares-intro-icon" aria-hidden="true" />
      </PageIntro>

      {isMobile ? (
        <section className="pillar-stack-mobile section-gap">
          {pilares.map((pilar, index) => (
            <article className="pillar-mobile-card" key={pilar.title}>
              <button
                type="button"
                className="pillar-mobile-header"
                onClick={() => setExpandedIndex(expandedIndex === index ? null : index)}
              >
                <span className="pillar-mobile-title">
                  <span className="pillar-chip-icon">{pilar.icon}</span>
                  {pilar.title}
                </span>
                <span className={`pillar-mobile-toggle ${expandedIndex === index ? 'is-open' : ''}`}>+</span>
              </button>
              {expandedIndex === index ? (
                <div className="pillar-mobile-body">
                  <p>{pilar.description}</p>
                  <h3>Areas de Desarrollo</h3>
                  <ul className="pillar-list">
                    {pilar.bullets.map((bullet, bulletIndex) => (
                      <li key={`${pilar.title}-${bullet}-${bulletIndex}`}>{bullet}</li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </article>
          ))}
        </section>
      ) : (
        <section className="pillar-stack section-gap">
          {pilares.map((pilar, index) => (
            <article className={`pillar-row ${index % 2 === 1 ? 'reverse' : ''}`} key={pilar.title}>
              <div className="pillar-copy">
                <span className="pillar-chip-icon">{pilar.icon}</span>
                <span className="pillar-label">{pilar.label}</span>
                <h2>{pilar.title}</h2>
                <p>{pilar.description}</p>
                <h3>Areas de Desarrollo</h3>
                <ul className="pillar-list">
                  {pilar.bullets.map((bullet, bulletIndex) => (
                    <li key={`${pilar.title}-${bullet}-${bulletIndex}`}>{bullet}</li>
                  ))}
                </ul>
              </div>
              <div className="pillar-media">
                <div className="pillar-media-inner">{pilar.icon}</div>
              </div>
            </article>
          ))}
        </section>
      )}

      <section className="section-card cta-inline pilares-cta">
        <h2>¿Listo para Desarrollarte?</h2>
        <p>
          Unete a LEAD Ulima y comienza tu transformacion en un lider emprendedor
          integral.
        </p>
        <button type="button" className="primary-btn">
          Postular ahora
        </button>
      </section>

      <HomeFooter />
    </article>
  )
}
