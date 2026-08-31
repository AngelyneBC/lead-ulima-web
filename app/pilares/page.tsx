"use client"

import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { PageIntro } from '@/components/PageIntro'
import { HomeFooter } from '@/components/home/HomeFooter'
import { ScrollReveal } from '@/components/ScrollReveal'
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
  quote: string
  description: string
  bullets: string[]
  icon: ReactNode
}

const fallbackPilares: Pilar[] = [
  {
    label: 'Formación y tecnología',
    title: 'LEAD Academia',
    quote: '«Donde la teoría se transforma en maestría tecnológica e innovación real.»',
    description: 'Espacio enfocado en potenciar habilidades tecnológicas mediante talleres prácticos, bootcamps y retos técnicos de alto impacto.',
    bullets: ['Desarrollo de habilidades académicas y técnicas aplicadas.', 'Vocación por la enseñanza y transferencia continua de conocimiento.', 'Impulso permanente a proyectos de innovación tecnológica.'],
    icon: <FaLightbulb aria-hidden="true" />,
  },
  {
    label: 'Gestión y liderazgo',
    title: 'Liderazgo',
    quote: '«Forjando el carácter, visión y empatía de los líderes que necesitamos.»',
    description: 'Espacio orientado a desarrollar líderes estratégicos mediante mentorías ejecutivas, resolución de problemas y networking.',
    bullets: ['Gestión de equipos, comunicación asertiva y accountability.', 'Charlas para potenciar la resiliencia y gestión emocional.', 'Mentorías en estrategia empresarial y transformación digital.'],
    icon: <FaPeopleGroup aria-hidden="true" />,
  },
  {
    label: 'Liderazgo femenino',
    title: 'Excelencia Femenina',
    quote: '«Inspirando y acelerando el protagonismo de mujeres.»',
    description: 'Espacio dedicado a promover el protagonismo de mujeres en STEAM a través de visibilización, empoderamiento y debate.',
    bullets: ['Participación protagónica en espacios de debate y decisión.', 'Empoderamiento, visión y networking para mujeres en STEAM.', 'Visibilización de referentes femeninos en paneles y foros.'],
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
      const fallback = fallbackPilares.find((pilar) => pilar.title.toLowerCase() === item.title.toLowerCase()) || fallbackPilares[index % fallbackPilares.length]

      return {
        label: `Pilar 0${index + 1}`,
        title: item.title,
        quote: fallback.quote,
        description: item.description || fallback.description,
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
        description="Los tres fundamentos estratégicos que sostienen nuestra filosofía de formación integral, excelencia e impacto."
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
                  <p className="pillar-quote">{pilar.quote}</p>
                  <p>{pilar.description}</p>
                  <h3>Áreas de Desarrollo</h3>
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
              <ScrollReveal key={pilar.title} delayMs={index * 150}>
                <article
                  id={`pilar-${index + 1}`}
                  className={`pillar-row ${index % 2 === 1 ? 'reverse' : ''}`}
                >
                  <div className="pillar-copy">
                    {/* Número grande con presencia nítida */}
                    <span className="pillar-index" aria-hidden="true">
                      {String(index + 1).padStart(2, '0')}
                    </span>

                    {/* Icono insignia con aura */}
                    <div className="pillar-chip-icon">
                      {pilar.icon}
                    </div>

                    <span className="pillar-label">{pilar.label}</span>

                    {/* Título de pilar */}
                    <h2>{pilar.title}</h2>

                    {/* Frase / Quote de impacto */}
                    <blockquote className="pillar-quote">
                      {pilar.quote}
                    </blockquote>

                    {/* Descripción */}
                    <p>{pilar.description}</p>

                    {/* Tags de desarrollo con stagger */}
                    <h3>Áreas de Desarrollo</h3>
                    <ul className="pillar-list">
                      {pilar.bullets.map((bullet, bulletIndex) => (
                        <li key={`${pilar.title}-${bullet}-${bulletIndex}`}>
                          {bullet}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Imagen y media container con badges y zoom */}
                  <div className="pillar-media">
                    <img
                      src={pillarImage}
                      alt={pilar.title}
                      className="pillar-media-img"
                      loading="lazy"
                    />
                    <div className="pillar-media-overlay">
                      <span className="pillar-media-badge">{pilar.label}</span>
                      <div className="pillar-media-icon-ring" aria-hidden="true">
                        {pilar.icon}
                      </div>
                    </div>
                  </div>
                </article>
              </ScrollReveal>
            )
          })}
        </section>
      )}

      <ScrollReveal>
        <HomeFooter />
      </ScrollReveal>

    </article>
  )
}
