"use client"

import { useEffect, useMemo, useState } from 'react'
import { HomeFooter } from '@/components/home/HomeFooter'
import { SectionHeading } from '@/components/SectionHeading'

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
          <div className="hero-progress">
            <span />
            <span className="is-active" />
            <span />
          </div>
        </div>
      </section>

      {/* 1. LIDERAZGO EJECUTIVO */}
      {executiveTeam.length > 0 && (
        <section className="section-gap">
          <SectionHeading title="Liderazgo Ejecutivo" center />
          <div className="exec-grid">
            {executiveTeam.map((leader) => {
              const fullName = `${leader.nombres} ${leader.apellido}`.trim()
              const roleText = formatMemberRole(leader)
              return (
                <article className="exec-card" key={leader.id}>
                  {leader.foto_url ? (
                    <img src={leader.foto_url} alt={fullName} className="avatar-lg-img" />
                  ) : (
                    <div className="avatar-lg avatar-initials-lg" aria-hidden="true">
                      {leader.nombres?.[0]}{leader.apellido?.[0]}
                    </div>
                  )}
                  <h3>
                    {leader.linkedin_url ? (
                      <a href={leader.linkedin_url} target="_blank" rel="noreferrer">
                        {fullName}
                      </a>
                    ) : (
                      fullName
                    )}
                  </h3>
                  <p className="exec-role-text">{roleText}</p>
                </article>
              )
            })}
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
            {areasTeam.map((member) => {
              const fullName = `${member.nombres} ${member.apellido}`.trim()
              const roleText = formatMemberRole(member)
              return (
                <article key={member.id} className="team-member-box area-member-box">
                  {member.foto_url ? (
                    <img src={member.foto_url} alt={fullName} className="team-member-avatar" />
                  ) : (
                    <div className="team-member-avatar-placeholder team-member-avatar-initials" aria-hidden="true">
                      {member.nombres?.[0]}{member.apellido?.[0]}
                    </div>
                  )}
                  <div className="team-member-content">
                    <h3 className="team-member-name">
                      {member.linkedin_url ? (
                        <a href={member.linkedin_url} target="_blank" rel="noreferrer">
                          {fullName}
                        </a>
                      ) : (
                        fullName
                      )}
                    </h3>
                    <p className="team-member-role area-badge">{roleText}</p>
                  </div>
                </article>
              )
            })}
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
            {pillarsTeam.map((member) => {
              const fullName = `${member.nombres} ${member.apellido}`.trim()
              const roleText = formatMemberRole(member)
              return (
                <article key={member.id} className="team-member-box pillar-member-box">
                  {member.foto_url ? (
                    <img src={member.foto_url} alt={fullName} className="team-member-avatar pillar-avatar-border" />
                  ) : (
                    <div className="team-member-avatar-placeholder team-member-avatar-initials pillar-avatar-border" aria-hidden="true">
                      {member.nombres?.[0]}{member.apellido?.[0]}
                    </div>
                  )}
                  <div className="team-member-content">
                    <h3 className="team-member-name">
                      {member.linkedin_url ? (
                        <a href={member.linkedin_url} target="_blank" rel="noreferrer">
                          {fullName}
                        </a>
                      ) : (
                        fullName
                      )}
                    </h3>
                    <p className="team-member-role pillar-badge">{roleText}</p>
                  </div>
                </article>
              )
            })}
          </div>
        </section>
      )}

      <HomeFooter />
    </article>
  )
}

