"use client"

import { useEffect, useState } from 'react'
import { FaRocket, FaTowerObservation, FaAward, FaGraduationCap } from 'react-icons/fa6'
import { HomeFooter } from '@/components/home/HomeFooter'
import { HomeTeamCard } from '@/components/home/HomeTeamCard'
import { SectionHeading } from '@/components/SectionHeading'

const homeAssets = {
  member1: '/assets/figma/3e8b66ea-b11c-43e8-8736-e51be9187eae.jpg',
  member2: '/assets/figma/816a7dbd-5595-45af-aee9-1218f86f1afe.jpg',
  member3: '/assets/figma/9707877e-86b3-433d-9086-a8652b67bdaa.jpg',
  excelencia: '/assets/figma/4b90b3f8-e06b-4532-8b45-2fd98ac8c62f.jpg',
  talleres: '/assets/figma/29788245-42f1-409f-a71a-003600b6a8b7.jpg',
  networking: '/assets/figma/d4b1e0a5-16a4-4f41-ac70-ea8f09334835.jpg',
  impacto: '/assets/figma/32de4314-3f29-4336-b0ef-924e644c0d8b.jpg',
}

const marqueeWords = ['INNOVACIÓN', 'IMPACTO', 'COMUNIDAD', 'LIDERAZGO']

const PILLAR_ICONS = [
  <FaRocket key="rocket" aria-hidden="true" />,
  <FaTowerObservation key="tower" aria-hidden="true" />,
  <FaAward key="award" aria-hidden="true" />,
  <FaGraduationCap key="grad" aria-hidden="true" />,
]

type DbPillar = {
  id: number
  title: string
  description: string
}

type Integrante = {
  id: number
  area_id: number
  puesto_id: number
  nombres: string
  apellido: string
  linkedin_url?: string | null
  foto_url?: string | null
  area_nombre?: string | null
  puesto_nombre?: string | null
}

export default function Page() {
  const [activeMissionTab, setActiveMissionTab] = useState<'mission' | 'vision'>('mission')
  const [integrantes, setIntegrantes] = useState<Integrante[]>([])
  const [pillars, setPillars] = useState<DbPillar[]>([])
  const [activePillarIndex, setActivePillarIndex] = useState(0)

  // Fetch pilares desde NeonDB
  useEffect(() => {
    let active = true
    fetch('/api/public/pillars')
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (active && Array.isArray(data)) setPillars(data)
      })
      .catch(() => { if (active) setPillars([]) })
    return () => { active = false }
  }, [])

  // Fetch integrantes desde NeonDB
  useEffect(() => {
    let active = true
    fetch('/api/public/integrantes')
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (active && Array.isArray(data)) setIntegrantes(data)
      })
      .catch(() => { if (active) setIntegrantes([]) })
    return () => { active = false }
  }, [])

  const carouselPillars = pillars.map((p, i) => ({
    icon: PILLAR_ICONS[i % PILLAR_ICONS.length],
    title: p.title,
    description: p.description,
    id: p.id,
  }))

  const activePillar = carouselPillars[activePillarIndex]

  const teamToRender = integrantes.map((m) => ({
    id: m.id,
    name: `${m.nombres} ${m.apellido}`.trim(),
    role: m.puesto_nombre === 'Dirección' ? m.area_nombre || m.puesto_nombre : `${m.puesto_nombre} de ${m.area_nombre}`,
    meta: m.area_nombre || '',
    profileUrl: m.linkedin_url || undefined,
    imageUrl: m.foto_url || undefined,
  }))

  const goToPrevPillar = () => {
    if (carouselPillars.length === 0) return
    setActivePillarIndex((prev) => (prev - 1 + carouselPillars.length) % carouselPillars.length)
  }

  const goToNextPillar = () => {
    if (carouselPillars.length === 0) return
    setActivePillarIndex((prev) => (prev + 1) % carouselPillars.length)
  }

  return (
    <article className="lead-page home-page" data-node-id="1:92">
      {/* HERO SECTION */}
      <section className="home-hero section-card">
        <div className="hero-cyber-ambient">
          <div className="ambient-beam beam-1" />
          <div className="ambient-beam beam-2" />
        </div>
        <p className="kicker hero-kicker-cyan">CAPÍTULO ULIMA</p>
        <h1 className="hero-lead-title">LEAD</h1>
        <p className="subtitle hero-subtitle">
          Empoderando futuros líderes en la Universidad de Lima
        </p>
        <div className="hero-cta-group">
          <a href="/contacto" className="hero-glass-cta-btn">
            <span>Únete al movimiento</span>
          </a>
        </div>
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
          <span className="member-holo-tag">+50 miembros activos</span>
        </div>
      </section>

      {/* NUESTROS VALORES & INFINITE TICKER MARQUEE BAND */}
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

      {/* MISSION & VISION */}
      <section className="mission-grid section-gap">
        <article className="panel-card">
          <div className="tab-row">
            <button
              type="button"
              className={`chip ${activeMissionTab === 'mission' ? 'chip-solid' : 'chip-ghost'}`}
              onClick={() => setActiveMissionTab('mission')}
              aria-pressed={activeMissionTab === 'mission'}
            >
              Misión
            </button>
            <button
              type="button"
              className={`chip ${activeMissionTab === 'vision' ? 'chip-solid' : 'chip-ghost'}`}
              onClick={() => setActiveMissionTab('vision')}
              aria-pressed={activeMissionTab === 'vision'}
            >
              Visión
            </button>
          </div>
          {activeMissionTab === 'mission' ? (
            <>
              <h2>Nuestra Misión</h2>
              <p>
                Crear oportunidades de aprendizaje, mediante mentoría, desarrollo de habilidades y experiencias prácticas para asegurar el éxito en entornos globales y STEM.
              </p>
              <blockquote>
                Buscamos desarrollar estudiantes capaces de generar cambios positivos y liderar con ética.
              </blockquote>
            </>
          ) : (
            <>
              <h2>Nuestra Visión</h2>
              <p>
                Crear un espacio donde todo estudiante de cualquier carrera cuente con el apoyo para aprender del mundo de la tecnología, definir un perfil de liderazgo y construir un futuro mejor.
              </p>
            </>
          )}
        </article>
        <article className="media-card">
          <img src={homeAssets.excelencia} alt="Excelencia e innovación" />
          <div className="media-caption">
            <span>Enfoque</span>
            <p>Excelencia &amp; Innovación</p>
          </div>
        </article>
      </section>

      {/* LEAD EN ACCIÓN */}
      <section className="section-gap">
        <SectionHeading
          title="Lead @ Ulima en Acción"
          description="Descubre cómo transformamos ideas en impacto real a través de eventos, talleres y proyectos que empoderan a nuestra comunidad estudiantil."
        >
          <div className="tab-row section-tabs">
            <span className="chip chip-solid">Eventos 2026</span>
            <span className="chip chip-ghost">Proyectos de impacto</span>
          </div>
        </SectionHeading>
        <div className="action-grid">
          <article className="action-main">
            <img src={homeAssets.talleres} alt="Talleres de innovación" />
            <div className="action-main-copy">
              <span className="action-label">DESTACADO</span>
              <h3>Talleres de Innovación 2026</h3>
              <p>
                Aprendiendo nuevas metodologías de liderazgo y design thinking para
                resolver problemas reales del campus.
              </p>
            </div>
          </article>
          <article className="action-side">
            <img src={homeAssets.networking} alt="Networking Lead" />
            <div className="action-side-copy">
              <h3>Networking Sessions</h3>
              <p>Conexiones profesionales</p>
            </div>
          </article>
          <article className="action-side">
            <img src={homeAssets.impacto} alt="Proyectos de impacto" />
            <div className="action-side-copy">
              <h3>Proyectos de Impacto</h3>
              <p>Transformando comunidades</p>
            </div>
          </article>
        </div>
      </section>

      {/* NUESTROS PILARES (FORMATO CAROUSEL IMAGEN 2) POSTERIOR A LEAD EN ACCIÓN */}
      {carouselPillars.length > 0 && activePillar && (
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
            <article className="pillar-carousel-card">
              <div className="pillar-carousel-icon-box">
                {activePillar.icon}
              </div>
              <h3 className="pillar-carousel-title">{activePillar.title}</h3>
              <p className="pillar-carousel-desc">{activePillar.description}</p>
            </article>
            <button type="button" className="pillar-nav pillar-nav-next" aria-label="Siguiente" onClick={goToNextPillar}>
              ›
            </button>
          </div>
          <div className="pillar-dots" aria-label="Selección de pilares">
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
        </section>
      )}

      {/* NUESTRO EQUIPO */}
      <section className="section-gap">
        <SectionHeading
          title="Nuestro Equipo"
          description="Las mentes detrás de la visión de Lead @ Ulima."
        />
        <div className="team-preview-grid">
          {teamToRender.map((member) => (
            <HomeTeamCard key={`${member.name}-${member.role}`} {...member} />
          ))}
        </div>
      </section>

      <HomeFooter />
    </article>
  )
}
