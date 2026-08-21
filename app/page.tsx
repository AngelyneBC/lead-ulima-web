"use client"

import { useEffect, useState } from 'react'
import { FaBoltLightning, FaHandshakeSimple, FaMedal, FaRocket, FaRegHeart } from 'react-icons/fa6'
import { HomeFooter } from '@/components/home/HomeFooter'
import { HomeTeamCard } from '@/components/home/HomeTeamCard'
import { HomeValueCard } from '@/components/home/HomeValueCard'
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

const values = [
  {
    title: 'Liderazgo con propósito',
    description: 'Los estudiantes desarrollan habilidades de liderazgo orientadas a generar un impacto positivo en su comunidad.',
    footer: 'IMPACTO POSITIVO EN LA COMUNIDAD',
    icon: <FaRocket aria-hidden="true" />,
    tone: 'rose',
  },
  {
    title: 'Excelencia',
    description: 'Promovemos el compromiso con la calidad, el aprendizaje continuo y el desarrollo académico y profesional.',
    footer: 'APRENDIZAJE CONTINUO Y DESARROLLO',
    icon: <FaMedal aria-hidden="true" />,
    tone: 'blue',
  },
  {
    title: 'Empoderamiento',
    description: 'Cada miembro reconoce su potencial y fortalece la confianza necesaria para impulsar ideas y proyectos.',
    footer: 'CONFIANZA PARA IMPULSAR IDEAS',
    icon: <FaBoltLightning aria-hidden="true" />,
    tone: 'orange',
  },
  {
    title: 'Colaboracion',
    description: 'El trabajo en equipo construye proyectos sólidos, fomenta el intercambio de ideas y fortalece la comunidad.',
    footer: 'TRABAJO EN EQUIPO Y COMUNIDAD',
    icon: <FaHandshakeSimple aria-hidden="true" />,
    tone: 'cyan',
  },
  {
    title: 'Impacto Social',
    description: 'Aplicamos conocimientos y liderazgo para contribuir positivamente a la sociedad de la Universidad de Lima.',
    footer: 'CONTRIBUCIÓN A LA SOCIEDAD ULIMA',
    icon: <FaRegHeart aria-hidden="true" />,
    tone: 'violet',
  },
] as const

const fallbackTeam = [
  { name: 'Carol Berropsi', role: 'PRESIDENTA', meta: 'Texto' },
  { name: 'Nombre y apellido', role: 'VICEPRESIDENTE', meta: 'Texto' },
  { name: 'Nombre y apellido', role: 'COORDINADORA DE CHIEF OF STAFF', meta: 'Texto' },
  { name: 'Nombre y apellido', role: 'COORDINADORA DE MARKETING', meta: 'Texto' },
  { name: 'Nombre y Apellido', role: 'COORDINADORA DE TREASURE AND FUNDRAISING', meta: 'Texto' },
]

type TeamMember = {
  id: number
  name: string
  role: string
  bio?: string | null
  meta?: string | null
  profile_url?: string | null
}

const pillars = [
  {
    icon: '🚀',
    title: 'Desarrollo Profesional',
    description: 'Formacion practica para fortalecer habilidades de liderazgo y empleabilidad.',
  },
  {
    icon: '💡',
    title: 'Innovacion',
    description: 'Espacios para crear soluciones con metodologias agiles y pensamiento creativo.',
  },
  {
    icon: '🤝',
    title: 'Comunidad',
    description: 'Red de estudiantes y mentores que colaboran para crecer juntos.',
  },
  {
    icon: '🌍',
    title: 'Impacto Social',
    description: 'Proyectos con proposito que generan cambios reales dentro y fuera del campus.',
  },
] as const

export default function Page() {
  const marqueeItems = ['INNOVACION', 'IMPACTO', 'COMUNIDAD', 'LIDERAZGO', 'EMPRENDIMIENTO']
  const [activePillarIndex, setActivePillarIndex] = useState(0)
  const [activeMissionTab, setActiveMissionTab] = useState<'mission' | 'vision'>('mission')
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([])
  const activePillar = pillars[activePillarIndex]

  useEffect(() => {
    let active = true

    fetch('/api/public/team-members')
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (active && Array.isArray(data)) {
          setTeamMembers(data)
        }
      })
      .catch(() => {
        if (active) setTeamMembers([])
      })

    return () => {
      active = false
    }
  }, [])

  const teamToRender =
    teamMembers.length > 0
      ? teamMembers.map((member) => ({
          name: member.name,
          role: member.role,
          meta: member.meta || member.bio || 'Texto',
          profileUrl: member.profile_url || undefined,
        }))
      : fallbackTeam

  const goToPrevPillar = () => {
    setActivePillarIndex((prev) => (prev - 1 + pillars.length) % pillars.length)
  }

  const goToNextPillar = () => {
    setActivePillarIndex((prev) => (prev + 1) % pillars.length)
  }

  return (
    <article className="lead-page home-page" data-node-id="1:92">
      <section className="home-hero section-card">
        <p className="kicker">CAPITULO ULIMA</p>
        <h1>LEAD</h1>
        <p className="subtitle">Motor de cambio en la Universidad de Lima</p>
        <button type="button" className="primary-btn">
          Unete al movimiento
        </button>
        <div className="member-strip">
          <div className="avatars">
            <img src={homeAssets.member1} alt="Miembro LEAD 1" />
            <img src={homeAssets.member2} alt="Miembro LEAD 2" />
            <img src={homeAssets.member3} alt="Miembro LEAD 3" />
          </div>
          <span>+30 miembros activos</span>
        </div>
      </section>

      <section className="marquee" aria-label="Valores LEAD">
        {marqueeItems.map((item, index) => (
          <div key={item} className="marquee-item">
            <p>{item}</p>
            {index < marqueeItems.length - 1 ? <span className="marquee-star">✦</span> : null}
          </div>
        ))}
      </section>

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
          <img src={homeAssets.excelencia} alt="Excelencia e innovacion" />
          <div className="media-caption">
            <span>Enfoque</span>
            <p>Excelencia &amp; Innovacion</p>
          </div>
        </article>
      </section>

      <section className="section-gap">
        <SectionHeading
          title="LEAD en Accion"
          description="Descubre como transformamos ideas en impacto real a traves de eventos, talleres y proyectos que empoderan a nuestra comunidad estudiantil."
        >
          <div className="tab-row section-tabs">
            <span className="chip chip-solid">Eventos 2026</span>
            <span className="chip chip-ghost">Proyectos de impacto</span>
          </div>
        </SectionHeading>
        <div className="action-grid">
          <article className="action-main">
            <img src={homeAssets.talleres} alt="Talleres de innovacion" />
            <div className="action-main-copy">
              <span className="action-label">DESTACADO</span>
              <h3>Talleres de Innovacion 2026</h3>
              <p>
                Aprendiendo nuevas metodologias de liderazgo y design thinking para
                resolver problemas reales del campus.
              </p>
            </div>
          </article>
          <article className="action-side">
            <img src={homeAssets.networking} alt="Networking LEAD" />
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

      <section className="section-gap">
        <SectionHeading
          title="Nuestros Valores"
          description="Los pilares que guian cada una de nuestras acciones."
          center
        />
        <div className="values-grid">
          {values.map((value) => (
            <HomeValueCard key={value.title} {...value} />
          ))}
        </div>
      </section>

      <section className="section-gap pillars-preview">
        <SectionHeading
          title="Nuestros Pilares"
          description="Las dimensiones que transforman estudiantes en lideres"
          center
        />
        <div className="pillar-slider-wrap">
          <button type="button" className="pillar-nav" aria-label="Anterior" onClick={goToPrevPillar}>
            ‹
          </button>
          <article className="pillar-card">
            <span className="pillar-icon">{activePillar.icon}</span>
            <h3>{activePillar.title}</h3>
            <p>{activePillar.description}</p>
          </article>
          <button type="button" className="pillar-nav" aria-label="Siguiente" onClick={goToNextPillar}>
            ›
          </button>
        </div>
        <div className="pillar-dots" aria-label="Seleccion de pilares">
          {pillars.map((pillar, index) => (
            <button
              key={pillar.title}
              type="button"
              className={index === activePillarIndex ? 'is-active' : undefined}
              aria-label={`Ir al pilar ${index + 1}`}
              aria-pressed={index === activePillarIndex}
              onClick={() => setActivePillarIndex(index)}
            />
          ))}
        </div>
      </section>

      <section className="section-gap">
        <SectionHeading
          title="Nuestro Equipo"
          description="Las mentes detras de la vision de LEAD Ulima."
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
