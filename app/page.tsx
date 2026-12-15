"use client"

import { useEffect, useState } from 'react'
import { FaRocket, FaTowerObservation, FaAward, FaGraduationCap } from 'react-icons/fa6'

import { HomeFooter } from '@/components/home/HomeFooter'
import { SectionHeading } from '@/components/SectionHeading'
import { HeroLeadTitle } from '@/components/HeroLeadTitle'
import { ScrollReveal } from '@/components/ScrollReveal'
import { MascotaTilt } from '@/components/MascotaTilt'

const homeAssets = {
  member1: '/assets/figma/user1.png',
  member2: '/assets/figma/user2.png',
  member3: '/assets/figma/user3.png',
  excelencia: '/assets/figma/leadEvento.png',
  talleres: '/assets/figma/LeadHome1.jpg',
  networking: '/assets/figma/LeadHome2.jpg',
  impacto: '/assets/figma/LeadHome3.jpg',
}

const marqueeWords = ['INNOVACIÓN', 'IMPACTO', 'COMUNIDAD', 'LIDERAZGO']

const PILLAR_ICONS = [
  <FaRocket key="rocket" aria-hidden="true" />,
  <FaTowerObservation key="tower" aria-hidden="true" />,
  <FaAward key="award" aria-hidden="true" />,
  <FaGraduationCap key="grad" aria-hidden="true" />,
]

type LumaEvent = {
  id: string
  title: string
  date?: string | null
  url?: string | null
}

type ActionCardKey = 'talleres' | 'networking' | 'impacto'

const ACTION_CARD_KEYWORDS: Record<ActionCardKey, string[]> = {
  talleres: ['taller', 'workshop', 'capacitación', 'bootcamp'],
  networking: ['network', 'mentor', 'conversatorio', 'meetup'],
  impacto: ['proyecto', 'impacto', 'voluntariado', 'hackathon', 'social'],
}

function formatEventDate(date: string) {
  return new Date(date).toLocaleDateString('es-PE', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

function pickCardEvent(events: LumaEvent[], key: ActionCardKey, now: number) {
  const keywords = ACTION_CARD_KEYWORDS[key]
  const matches = events.filter(
    (ev) => ev.date && keywords.some((word) => ev.title.toLowerCase().includes(word))
  )
  const upcoming = matches
    .filter((ev) => new Date(ev.date as string).getTime() >= now)
    .sort((a, b) => new Date(a.date as string).getTime() - new Date(b.date as string).getTime())
  if (upcoming.length > 0) return { event: upcoming[0], upcoming: true }
  const past = matches.sort(
    (a, b) => new Date(b.date as string).getTime() - new Date(a.date as string).getTime()
  )
  if (past.length > 0) return { event: past[0], upcoming: false }
  return null
}

function ActionCardDate({ events, cardKey, now }: { events: LumaEvent[]; cardKey: ActionCardKey; now: number }) {
  const picked = pickCardEvent(events, cardKey, now)
  if (!picked) {
    return <span className="action-date">Fecha por anunciar</span>
  }
  const label = `${picked.upcoming ? 'Próxima fecha' : 'Última edición'}: ${formatEventDate(picked.event.date as string)}`
  return picked.event.url ? (
    <a className="action-date" href={picked.event.url} target="_blank" rel="noreferrer">
      {label}
    </a>
  ) : (
    <span className="action-date">{label}</span>
  )
}

type DbPillar = {
  id: number
  title: string
  description: string
}

type DbAlianza = {
  id: number
  title: string
  img: string | null
}

export default function Page() {
  const [activeMissionTab, setActiveMissionTab] = useState<'mission' | 'vision'>('mission')
  const [activeActionTab, setActiveActionTab] = useState<'events' | 'projects'>('events')
  const [pillars, setPillars] = useState<DbPillar[]>([])
  const [activePillarIndex, setActivePillarIndex] = useState(0)
  const [alianzas, setAlianzas] = useState<DbAlianza[]>([])
  const [scrollY, setScrollY] = useState(0)
  const [lumaEvents, setLumaEvents] = useState<LumaEvent[]>([])
  const [now] = useState(() => Date.now())

  useEffect(() => {
    const handleScroll = () => {
      setScrollY(window.scrollY)
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

 
  useEffect(() => {
    let active = true
    fetch('/api/public/pillars')
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (active && Array.isArray(data)) setPillars(data)
      })
      .catch(() => { if (active) setPillars([]) })

    fetch('/api/public/alianzas')
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (active && Array.isArray(data)) setAlianzas(data)
      })
      .catch(() => { if (active) setAlianzas([]) })

    fetch('/api/luma-events')
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (active && Array.isArray(data)) setLumaEvents(data)
      })
      .catch(() => { if (active) setLumaEvents([]) })

    return () => { active = false }
  }, [])


  const carouselPillars = pillars.map((p, i) => ({
    icon: PILLAR_ICONS[i % PILLAR_ICONS.length],
    title: p.title,
    description: p.description,
    id: p.id,
  }))

  const activePillar = carouselPillars[activePillarIndex]
  const heroScrollProgress = Math.min(scrollY / 900, 1)


  const goToPrevPillar = () => {
    if (carouselPillars.length === 0) return
    setActivePillarIndex((prev) => (prev - 1 + carouselPillars.length) % carouselPillars.length)
  }

  const goToNextPillar = () => {
    if (carouselPillars.length === 0) return
    setActivePillarIndex((prev) => (prev + 1) % carouselPillars.length)
  }

  return (
    <article className="lead-page" data-node-id="1:92">
      {}
      <section
        className="home-hero"
        style={{
          WebkitMaskImage: `linear-gradient(to bottom, rgba(0, 0, 0, ${1 - heroScrollProgress}) 0%, rgba(0, 0, 0, 1) ${20 + heroScrollProgress * 30}%)`,
          maskImage: `linear-gradient(to bottom, rgba(0, 0, 0, ${1 - heroScrollProgress}) 0%, rgba(0, 0, 0, 1) ${20 + heroScrollProgress * 30}%)`,
        }}
      >
        {}
        <div className="hero-cyber-ambient">
          <div className="ambient-beam beam-1" />
          <div className="ambient-beam beam-2" />
        </div>
        <div className="hero-geometry" aria-hidden="true">
          <span className="hero-geometry-line hero-geometry-line-a" />
          <span className="hero-geometry-line hero-geometry-line-b" />
          <span className="hero-geometry-node hero-geometry-node-a" />
          <span className="hero-geometry-node hero-geometry-node-b" />
          <span className="hero-geometry-node hero-geometry-node-c" />
        </div>

        {}
        <div className="hero-content">
          {}
          <span className="hero-glass-badge">
            <span className="badge-dot" aria-hidden="true" />
            Capítulo Estudiantil
          </span>

          {}
          <HeroLeadTitle text="LEAD" />

          <p className="subtitle hero-subtitle">
            Empoderando futuros líderes en tecnología, innovación y propósito.
          </p>

          {}
          <p className="hero-support-line">Más de 60 estudiantes construyendo liderazgo real, juntos.</p>
          <div className="hero-cta-group">
            <a href="/contacto" className="hero-glass-cta-btn">
              <span>Únete al movimiento</span>
            </a>
          </div>

          {}
          <div className="member-strip hero-member-strip">
            <div className="avatars halo-avatars">
              <div className="avatar-halo-wrap">
                <img src={homeAssets.member1} alt="Miembro LEAD 1" />
              </div>
              <div className="avatar-halo-wrap">
                <img src={homeAssets.member2} alt="Miembro LEAD 2" />
              </div>
              <div className="avatar-halo-wrap">
                <img src={homeAssets.member3} alt="Miembro LEAD 3" />
              </div>
            </div>
            <span className="member-holo-tag">+60 miembros activos</span>
          </div>
        </div>

        {}
        <div className="hero-pet-col">
          {}
          <div className="hero-widgets" aria-hidden="true">
            <div className="hero-widget hero-widget-w1">
              <span className="hero-widget-icon">🏆</span>
              <div className="hero-widget-body">
                <span className="hero-widget-label">Comunidad</span>
                <span className="hero-widget-value">+60 Miembros</span>
              </div>
            </div>
            <div className="hero-widget hero-widget-w2">
              <span className="hero-widget-icon">🚀</span>
              <div className="hero-widget-body">
                <span className="hero-widget-label">Próximo</span>
                <a href="/eventos" className="hero-widget-link">Ver Eventos →</a>
              </div>
            </div>
            <div className="hero-widget hero-widget-w3">
              <span className="hero-widget-icon">✦</span>
              <div className="hero-widget-body">
                <span className="hero-widget-label">Aliado</span>
                <span className="hero-widget-value">Lead Américas</span>
              </div>
            </div>
          </div>

          {}
          <div
            className="hero-pet-hideout"
            style={{ opacity: Math.max(1 - scrollY / 650, 0) }}
          >
            <MascotaTilt
              src="/assets/pet/pet1.png"
              alt="Mascota LEAD con casco espacial"
              max={15}
              scale={1.05}
              perspective={1000}
            />
          </div>
        </div>
      </section>

      {}
      <ScrollReveal className="values-reveal">
        <section className="section-gap values-section-wrap" aria-label="Nuestros Valores">
          <div className="marquee-ticker-container">
            <div className="marquee-ticker-track">
              {[...Array(4)].map((_, loopIdx) => (
                <div key={loopIdx} className="marquee-ticker-group">
                  {marqueeWords.map((word) => (
                    <div key={`${loopIdx}-${word}`} className="marquee-ticker-unit">
                      <span className="marquee-word">{word}</span>
                      <span className="marquee-sparkle">✦</span>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </section>
      </ScrollReveal>

      {}
      <section className="mission-grid mission-flow-section section-gap">
        <ScrollReveal className="mission-copy-reveal">
          <article className="panel-card">
            <div className="tab-row" role="tablist" aria-label="Misión y visión">
              <button
                type="button"
                role="tab"
                id="mission-tab"
                aria-controls="mission-panel"
                aria-selected={activeMissionTab === 'mission'}
                className={`chip ${activeMissionTab === 'mission' ? 'chip-solid' : 'chip-ghost'}`}
                onClick={() => setActiveMissionTab('mission')}
              >
                Misión
              </button>
              <button
                type="button"
                role="tab"
                id="vision-tab"
                aria-controls="vision-panel"
                aria-selected={activeMissionTab === 'vision'}
                className={`chip ${activeMissionTab === 'vision' ? 'chip-solid' : 'chip-ghost'}`}
                onClick={() => setActiveMissionTab('vision')}
              >
                Visión
              </button>
            </div>
            <div
              className="mission-tab-content"
              role="tabpanel"
              id="mission-panel"
              aria-labelledby="mission-tab"
              hidden={activeMissionTab !== 'mission'}
            >
              <h2>Nuestra Misión</h2>
              <p>
                Crear oportunidades de aprendizaje, mediante mentoría, desarrollo de habilidades y experiencias prácticas para asegurar el éxito en entornos globales y STEM.
              </p>
              <blockquote>
                Buscamos desarrollar estudiantes capaces de generar cambios positivos y liderar con ética.
              </blockquote>
            </div>
            <div
              className="mission-tab-content"
              role="tabpanel"
              id="vision-panel"
              aria-labelledby="vision-tab"
              hidden={activeMissionTab !== 'vision'}
            >
              <h2>Nuestra Visión</h2>
              <p>
                Crear un espacio donde todo estudiante de cualquier carrera cuente con el apoyo para aprender del mundo de la tecnología, definir un perfil de liderazgo y construir un futuro mejor.
              </p>
            </div>
          </article>
        </ScrollReveal>
        <ScrollReveal className="mission-media-reveal" delayMs={200}>
          <article className="media-card mission-media-card">
            <img src={homeAssets.excelencia} alt="Excelencia e innovación" />
            <div className="media-caption">
              <span>Enfoque</span>
              <p>Excelencia &amp; Innovación</p>
            </div>
          </article>
        </ScrollReveal>
      </section>

      {carouselPillars.length > 0 && activePillar && (
        <ScrollReveal delayMs={100}>
          <section className="section-gap pillars-preview">
            <SectionHeading
              title="Nuestros Pilares"
              description="Las dimensiones que transforman estudiantes en líderes"
              center
            />
            <div className="pillar-slider-wrap">
              <button type="button" className="pillar-nav pillar-nav-prev" aria-label="Anterior" onClick={goToPrevPillar}>
                ‹
              </button>
              <article
                className="pillar-carousel-card"
                key={activePillar.id}
                data-pillar-index={activePillarIndex}
              >
                <a className="pillar-carousel-link" href={`/pilares?pillar=${activePillarIndex + 1}`} aria-label={`Explorar el pilar ${activePillar.title}`}>
                  <span className="pillar-carousel-number" aria-hidden="true">{String(activePillarIndex + 1).padStart(2, '0')}</span>
                  <div className="pillar-carousel-icon-box">
                    {activePillar.icon}
                  </div>
                  <div className="pillar-carousel-copy">
                    <span className="pillar-carousel-kicker">
                      Pilar {String(activePillarIndex + 1).padStart(2, '0')} / {String(carouselPillars.length).padStart(2, '0')}
                    </span>
                    <h3 className="pillar-carousel-title">{activePillar.title}</h3>
                    <p className="pillar-carousel-desc">{activePillar.description}</p>
                    <span className="pillar-carousel-explore">Explora este pilar <b aria-hidden="true">→</b></span>
                  </div>
                </a>
              </article>
              <button type="button" className="pillar-nav pillar-nav-next" aria-label="Siguiente" onClick={goToNextPillar}>
                ›
              </button>
            </div>
            <div className="pillar-progress" aria-label="Selección de pilares">
              <span className="pillar-progress-current">{String(activePillarIndex + 1).padStart(2, '0')}</span>
              <span className="pillar-progress-track" aria-hidden="true"><span style={{ width: `${((activePillarIndex + 1) / carouselPillars.length) * 100}%` }} /></span>
              <span className="pillar-progress-total">{String(carouselPillars.length).padStart(2, '0')}</span>
              <div className="pillar-dots">
              {carouselPillars.map((pillar, index) => (
                <button
                  key={pillar.id}
                  type="button"
                  className={index === activePillarIndex ? 'is-active' : undefined}
                  aria-label={`Ir al pilar ${index + 1}`}
                  aria-pressed={index === activePillarIndex}
                  onClick={() => setActivePillarIndex(index)}
                />
              ))}
              </div>
            </div>
          </section>
        </ScrollReveal>
      )}

      {}
      <ScrollReveal delayMs={100}>
      <div className="action-section-fullbleed">
        <section className="section-gap">
          <SectionHeading
            title="Lead At ULima en Acción"
            description="El espacio donde el liderazgo estudiantil cobra vida. Impulsamos tu participación con herramientas de alto nivel, aprendizaje práctico y proyectos con propósito real."
          >
            <div className="tab-row section-tabs">
              <button
                type="button"
                className={`chip ${activeActionTab === 'events' ? 'chip-solid' : 'chip-ghost'}`}
                onClick={() => setActiveActionTab('events')}
                aria-pressed={activeActionTab === 'events'}
              >
                Eventos 2026
              </button>
            </div>
          </SectionHeading>
          <div className="action-grid">
            <article className="action-main">
              <img src={homeAssets.talleres} alt="Talleres de innovación" />
              <div className="action-main-copy">
                <span className="action-label">DESTACADO</span>
                <ActionCardDate events={lumaEvents} cardKey="talleres" now={now} />
                <h3>Talleres Innovadores</h3>
                <p>
                  Desarrolla tu potencial de liderazgo y aprende a resolver problemas reales dentro y fuera del campus.
                </p>
              </div>
            </article>
            <article className="action-side">
              <img src={homeAssets.networking} alt="Networking Lead" />
              <div className="action-side-copy">
                <ActionCardDate events={lumaEvents} cardKey="networking" now={now} />
                <h3>Networking Sessions</h3>
                <p>Conecta con líderes para impulsar tu futuro profesional.</p>
              </div>
            </article>
            <article className="action-side">
              <img src={homeAssets.impacto} alt="Proyectos de impacto" />
              <div className="action-side-copy">
                <ActionCardDate events={lumaEvents} cardKey="impacto" now={now} />
                <h3>Proyectos de Impacto</h3>
                <p>Lidera iniciativas que generan un cambio real.</p>
              </div>
            </article>
          </div>
          <div className="action-footer-cta">
            <a href="/eventos">Ver todos los eventos <span aria-hidden="true">→</span></a>
          </div>
        </section>
      </div>
    </ScrollReveal>


      {}
      {alianzas.length > 0 && (
        <ScrollReveal delayMs={100}>
          <section className="section-gap alianzas-section">
            <SectionHeading
              title="Alianzas Estratégicas"
              description="Organizaciones y comunidades aliadas que impulsan el crecimiento y desarrollo de nuestros líderes."
              center
            />
            <div className="alianzas-grid">
              {alianzas.map((alianza) => (
                <div key={alianza.id} className="alianza-card" title={alianza.title}>
                  {alianza.img ? (
                    <img
                      src={alianza.img}
                      alt={alianza.title}
                      className="alianza-img"
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                       
                        const target = e.currentTarget
                        target.style.display = 'none'
                        if (target.nextElementSibling) {
                          (target.nextElementSibling as HTMLElement).style.display = 'block'
                        }
                      }}
                    />
                  ) : null}
                  <span
                    className="alianza-placeholder-text"
                    style={{ display: alianza.img ? 'none' : 'block' }}
                  >
                    {alianza.title}
                  </span>
                </div>
              ))}
            </div>
          </section>
        </ScrollReveal>
      )}

      <ScrollReveal delayMs={100}>
        <HomeFooter />
      </ScrollReveal>
    </article>
  )
}
