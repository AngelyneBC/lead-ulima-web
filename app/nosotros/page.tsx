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
  const coordinatorsTeam = useMemo(
    () => members.filter((m) => m.puesto_id !== 1 && m.puesto_nombre !== 'Dirección'),
    [members]
  )

  return (
    <article className="lead-page" data-node-id="12:547">
      <section className="team-hero">
        <img src={teamAssets.hero} alt="Lead @ Ulima Team" />
        <div className="team-hero-overlay">
          <div className="hero-divider-row">
            <span />
            <p className="kicker">Conoce a</p>
            <span />
          </div>
          <h1>Nuestro Equipo</h1>
          <p>Las personas que hacen posible la transformación de Lead @ Ulima.</p>
          <div className="hero-progress">
            <span />
            <span className="is-active" />
            <span />
          </div>
        </div>
      </section>

      {executiveTeam.length > 0 && (
        <section className="section-gap">
          <SectionHeading title="Liderazgo Ejecutivo" center />
          <div className="exec-grid">
            {executiveTeam.map((leader) => {
              const fullName = `${leader.nombres} ${leader.apellido}`.trim()
              return (
                <article className="exec-card" key={leader.id}>
                  {leader.foto_url ? (
                    <img src={leader.foto_url} alt={fullName} className="avatar-lg-img" />
                  ) : (
                    <div className="avatar-lg" />
                  )}
                  <span className="chip">{leader.area_nombre || 'Dirección'}</span>
                  <h3>
                    {leader.linkedin_url ? (
                      <a href={leader.linkedin_url} target="_blank" rel="noreferrer">
                        {fullName}
                      </a>
                    ) : (
                      fullName
                    )}
                  </h3>
                  <p>{leader.area_nombre || 'Dirección General'}</p>
                </article>
              )
            })}
          </div>
        </section>
      )}

      {coordinatorsTeam.length > 0 && (
        <section className="section-gap">
          <SectionHeading
            title="Equipo de Coordinaciones"
            description="Coordinadoras y líderes de áreas estratégicas en Lead @ Ulima."
            center
          />
          <div className="area-stack">
            <article className="area-card area-rose">
              <div className="volunteer-grid">
                {coordinatorsTeam.map((member) => {
                  const fullName = `${member.nombres} ${member.apellido}`.trim()
                  return (
                    <article key={member.id} className="volunteer-card">
                      {member.foto_url ? (
                        <img src={member.foto_url} alt={fullName} className="avatar-sm-img" />
                      ) : (
                        <div className="avatar-sm" />
                      )}
                      <div>
                        <p className="volunteer-name">
                          {member.linkedin_url ? (
                            <a href={member.linkedin_url} target="_blank" rel="noreferrer">
                              {fullName}
                            </a>
                          ) : (
                            fullName
                          )}
                        </p>
                        <span className="volunteer-role">{member.area_nombre}</span>
                      </div>
                    </article>
                  )
                })}
              </div>
            </article>
          </div>
        </section>
      )}

      <HomeFooter />
    </article>
  )
}
