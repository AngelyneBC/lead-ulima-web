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
    label: 'Formación y tecnología',
    title: 'LEAD Academia',
    description: 'Espacio enfocado en desarrollar habilidades profesionales y tecnológicas a través de clases prácticas, talleres y actividades que permitan experimentar al participante.',
    bullets: ['Desarrollo de habilidades académicas.', 'Vocación por la enseñanza.', 'Búsqueda constante de nuevo conocimiento.'],
    icon: <FaLightbulb aria-hidden="true" />,
  },
  {
    label: 'Gestión y liderazgo',
    title: 'Liderazgo',
    description: 'Permitimos que los participantes desarrollen habilidades para ser líderes en las áreas de su interés mediante talleres, mentorías, charlas y eventos didácticos de networking.',
    bullets: ['Gestión de equipos, comunicación asertiva, objetividad y accountability.', 'Charlas para potenciar la gestión emocional.', 'Mentorías en gestión empresarial, desarrollo de carrera, emprendimiento y transformación digital.'],
    icon: <FaPeopleGroup aria-hidden="true" />,
  },
  {
    label: 'Liderazgo femenino',
    title: 'Excelencia Femenina',
    description: 'Promovemos la participación y liderazgo de las mujeres en espacios académicos, profesionales y de toma de decisiones, fomentando la igualdad de oportunidades.',
    bullets: ['Participación activa en actividades académicas y debates.', 'Empoderamiento y liderazgo femenino.', 'Programas de mentoría y networking para mujeres.', 'Visibilización de referentes femeninos mediante charlas y paneles.'],
    icon: <FaRocket aria-hidden="true" />,
  },
]

export default function Page() {
  const [pillarsData, setPillarsData] = useState<PilarApi[]>([])
  const [isMobile, setIsMobile] = useState(false)
  const [expandedIndex, setExpandedIndex] = useState<number | null>(() => {
    if (typeof window === 'undefined') return 0
    const requestedPillar = Number(new URLSearchParams(window.location.search).get('pillar'))
    return Number.isInteger(requestedPillar) && requestedPillar > 0 ? requestedPillar - 1 : 0
  })

  useEffect(() => {
    const requestedPillar = Number(new URLSearchParams(window.location.search).get('pillar'))
    if (!Number.isInteger(requestedPillar) || requestedPillar < 1) return

    window.setTimeout(() => {
      document.getElementById(`pilar-${requestedPillar}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }, 180)
  }, [])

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

    return pillarsData.map((item, index) => {
      const fallback = fallbackPilares.find((pilar) => pilar.title.toLowerCase() === item.title.toLowerCase()) || fallbackPilares[index]

      return {
      label: `Pilar ${index + 1}`,
      title: item.title,
      description: fallback.description || item.description,
      bullets: fallback.bullets,
      icon:
        index % 3 === 0 ? (
          <FaLightbulb aria-hidden="true" />
        ) : index % 3 === 1 ? (
          <FaPeopleGroup aria-hidden="true" />
        ) : (
          <FaRocket aria-hidden="true" />
        ),
      }
    })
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
        <section className="pillar-stack-mobile section-gap is-in-view">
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
                  <div className="pillar-mobile-visual" aria-hidden="true">
                    <img
                      src={index === 0 ? '/assets/figma/pilar1.png' : index === 1 ? '/assets/figma/pilar2.png' : '/assets/figma/pilar3.png'}
                      alt=""
                    />
                    <span>{pilar.label}</span>
                  </div>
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
          <div className="pillar-scroll-progress" aria-hidden="true"><span /></div>
          {pilares.map((pilar, index) => {
            const pillarImage =
              index === 0
                ? '/assets/figma/pilar1.png'
                : index === 1
                ? '/assets/figma/pilar2.png'
                : '/assets/figma/pilar3.png'

            return (
              <article id={`pilar-${index + 1}`} className={`pillar-row ${index % 2 === 1 ? 'reverse' : ''} ${index === 2 ? 'pillar-row--feature' : ''}`} key={pilar.title}>
                <div className="pillar-copy">
                  <span className="pillar-index" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
                  <span className="pillar-chip-icon">{pilar.icon}</span>
                  <span className="pillar-label">{pilar.label}</span>
                  <h2>{pilar.title}</h2>
                  <p>{pilar.description}</p>
                  <h3>Áreas de Desarrollo</h3>
                  <ul className="pillar-list">
                    {pilar.bullets.map((bullet, bulletIndex) => (
                      <li key={`${pilar.title}-${bullet}-${bulletIndex}`}>{bullet}</li>
                    ))}
                  </ul>
                </div>
                <div className="pillar-media">
                  <img src={pillarImage} alt={pilar.title} className="pillar-media-img" />
                  <div className="pillar-media-overlay">
                    <span className="pillar-media-badge">{pilar.label}</span>
                    <div className="pillar-media-icon-ring">{pilar.icon}</div>
                  </div>
                </div>
              </article>
            )
          })}
        </section>
      )}

      <HomeFooter />
    </article>
  )
}
