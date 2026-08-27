"use client"

import { useEffect, useMemo, useState } from 'react'
import { HomeFooter } from '@/components/home/HomeFooter'
import { SectionHeading } from '@/components/SectionHeading'
import { ScrollReveal } from '@/components/ScrollReveal'

const teamAssets = {
  hero: '/assets/figma/4fdf3cd0-4b28-487f-8b7d-a534150a58e1.jpg',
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

function formatMemberRole(m: {
  nombres?: string
  apellido?: string
  area_nombre?: string | null
  puesto_nombre?: string | null
}) {
  const area = (m.area_nombre || '').trim()
  const areaLower = area.toLowerCase()
  const nombres = (m.nombres || '').trim().toLowerCase()

  if (areaLower.includes('presidenta')) return 'Presidenta'
  if (areaLower.includes('vicepresidente')) return 'Vicepresidente'

  if (
    areaLower.includes('marketing') ||
    areaLower.includes('chief of staff') ||
    areaLower.includes('gestión humana') ||
    areaLower.includes('gestion humana') ||
    areaLower.includes('treasury') ||
    areaLower.includes('fundraising')
  ) {
    return `Jefa del Área de ${area}`
  }

  if (
    areaLower.includes('lead academia') ||
    areaLower.includes('academia') ||
    areaLower.includes('excelencia femenina') ||
    areaLower.includes('liderazgo')
  ) {
    const isMale = nombres.startsWith('leonardo') || nombres.startsWith('paolo')
    const directorPrefix = isMale ? 'Director del Pilar' : 'Directora del Pilar'
    return `${directorPrefix} ${area}`
  }

  return area || m.puesto_nombre || ''
}

function memberStatement(name: string, isExecutive: boolean) {
  const firstName = name.split(' ')[0].toLowerCase()
  if (firstName === 'carol') return 'Lead para mí es el espacio donde dejé de esperar oportunidades y empecé a crearlas.'
  if (firstName === 'paolo') return 'Aquí aprendí que el liderazgo no es un cargo, es una responsabilidad diaria con la comunidad.'
  return isExecutive
    ? 'Creo en un liderazgo cercano, capaz de convertir el propósito compartido en acción.'
    : 'En Lead encuentro un espacio para aprender, aportar y crear oportunidades junto a mi comunidad.'
}

function memberStrengths(area?: string | null) {
  const normalizedArea = (area || '').toLowerCase()
  if (normalizedArea.includes('marketing')) return ['Estrategia', 'Comunidad', 'Creatividad']
  if (normalizedArea.includes('fundraising') || normalizedArea.includes('treasury')) return ['Fundraising', 'Alianzas', 'Impacto']
  if (normalizedArea.includes('gestiÃ³n humana') || normalizedArea.includes('gestion humana')) return ['Talento', 'Comunidad', 'Cultura']
  if (normalizedArea.includes('academia')) return ['FacilitaciÃ³n', 'Aprendizaje', 'TecnologÃ­a']
  return ['Liderazgo', 'Comunidad', 'Impacto']
}

function TeamFlipCard({ member, role, executive = false, variant, delayMs = 0 }: {
  member: Integrante
  role: string
  executive?: boolean
  variant?: 'area' | 'pillar'
  delayMs?: number
}) {
  const fullName = `${member.nombres} ${member.apellido}`.trim()
  const initials = `${member.nombres?.[0] || ''}${member.apellido?.[0] || ''}`
  const statement = memberStatement(fullName, executive)
  const strengths = memberStrengths(member.area_nombre)

  return (
    <ScrollReveal className="team-card-reveal" delayMs={delayMs}>
      <div className={`team-flip-scene ${executive ? 'team-flip-scene--executive' : ''}`}>
        <a
          className={`team-flip-card ${variant ? `team-flip-card--${variant}` : ''}`}
          href={member.linkedin_url || undefined}
          target={member.linkedin_url ? '_blank' : undefined}
          rel={member.linkedin_url ? 'noreferrer' : undefined}
          aria-label={member.linkedin_url ? `Ver el perfil de LinkedIn de ${fullName}` : fullName}
        >
          <span className="team-flip-card__inner">
            <span className="team-flip-card__face team-flip-card__front">
              {member.foto_url ? <img src={member.foto_url} alt={fullName} className="team-flip-card__photo" /> : <span className="team-flip-card__initials" aria-hidden="true">{initials}</span>}
              <span className="team-flip-card__name">{fullName}</span>
              <span className="team-flip-card__role">{role}</span>
            </span>
            <span className="team-flip-card__face team-flip-card__back">
              <span className="team-flip-card__quote">{statement}</span>
              <span className="team-flip-card__tags" aria-label="Fortalezas">
                {strengths.map((strength) => <span key={strength}>{strength}</span>)}
              </span>
              {member.linkedin_url ? <span className="team-flip-card__link">Ver LinkedIn ↗</span> : <span className="team-flip-card__link">Conoce su historia</span>}
            </span>
          </span>
        </a>
      </div>
    </ScrollReveal>
  )
}

export default function Page() {
  const [members, setMembers] = useState<Integrante[]>([])

  useEffect(() => {
    let active = true
    fetch('/api/public/integrantes')
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (active && Array.isArray(data)) setMembers(data)
      })
      .catch(() => {
        if (active) setMembers([])
      })

    return () => {
      active = false
    }
  }, [])

  const executiveTeam = useMemo(
    () => members.filter((m) => m.puesto_id === 1 || m.puesto_nombre === 'Dirección'),
    [members]
  )

  const areasTeam = useMemo(
    () =>
      members.filter((m) => {
        if (m.puesto_id === 1 || m.puesto_nombre === 'Dirección') return false
        const area = (m.area_nombre || '').toLowerCase()
        return (
          area.includes('chief of staff') ||
          area.includes('treasury') ||
          area.includes('fundraising') ||
          area.includes('marketing') ||
          area.includes('gestión humana') ||
          area.includes('gestion humana')
        )
      }),
    [members]
  )

  const pillarsTeam = useMemo(
    () =>
      members.filter((m) => {
        if (m.puesto_id === 1 || m.puesto_nombre === 'Dirección') return false
        const area = (m.area_nombre || '').toLowerCase()
        return (
          area.includes('lead academia') ||
          area.includes('academia') ||
          area.includes('excelencia femenina') ||
          area.includes('liderazgo')
        )
      }),
    [members]
  )

  return (
    <article className="lead-page" data-node-id="12:547">
      <section className="team-hero">
        <img src={teamAssets.hero} alt="Lead At ULima Team" />
        <div className="team-hero-overlay">
          <div className="hero-divider-row">
            <span />
            <p className="kicker">Conoce a</p>
            <span />
          </div>
          <h1>Nuestro Equipo</h1>
          <p>Las personas que hacen posible la transformación de Lead At ULima.</p>
          <p className="team-hero-manifesto">Donde el potencial estudiantil encuentra su propósito.</p>
          <div className="hero-progress">
            <span />
            <span className="is-active" />
            <span />
          </div>
        </div>
      </section>

      {/* 1. LIDERAZGO EJECUTIVO */}
      {executiveTeam.length > 0 && (
        <section className="section-gap exec-editorial-section">
          <ScrollReveal>
            <SectionHeading title="Las personas detrás de la transformación" description="Liderazgo cercano que convierte propósito compartido en acción." center />
          </ScrollReveal>
          <div className="exec-grid">
            {executiveTeam.map((leader, index) => (
              <TeamFlipCard key={leader.id} member={leader} role={formatMemberRole(leader)} executive delayMs={index * 120} />
            ))}
          </div>
        </section>
      )}

      {/* 2. JEFATURAS DE ÁREAS */}
      {areasTeam.length > 0 && (
        <section className="section-gap">
          <SectionHeading
            title="Jefaturas de Áreas"
            description="Líderes a cargo de la gestión, operaciones, marketing y talento en Lead At ULima."
            center
          />
          <div className="team-group-grid areas-grid">
            {areasTeam.map((member, index) => (
              <TeamFlipCard key={member.id} member={member} role={formatMemberRole(member)} variant="area" delayMs={index * 100} />
            ))}
          </div>
        </section>
      )}

      {/* 3. DIRECCIÓN DE PILARES */}
      {pillarsTeam.length > 0 && (
        <section className="section-gap">
          <SectionHeading
            title="Dirección de Pilares"
            description="Líderes estratégicos al frente de los pilares formativos y de desarrollo integral."
            center
          />
          <div className="team-group-grid pillars-grid">
            {pillarsTeam.map((member, index) => (
              <TeamFlipCard key={member.id} member={member} role={formatMemberRole(member)} variant="pillar" delayMs={index * 100} />
            ))}
          </div>
        </section>
      )}

      <section className="team-purpose-cta" aria-label="Únete al equipo LEAD">
        <p>El próximo capítulo de LEAD también puede llevar tu nombre.</p>
        <a href="/contacto">¿Quieres ser parte? <span aria-hidden="true">↗</span></a>
      </section>

      <HomeFooter />
    </article>
  )
}
