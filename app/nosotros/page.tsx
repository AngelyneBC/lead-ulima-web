"use client"

import { useEffect, useMemo, useState } from 'react'
import { HomeFooter } from '@/components/home/HomeFooter'
import { SectionHeading } from '@/components/SectionHeading'

const teamAssets = {
  hero: '/assets/figma/4fdf3cd0-4b28-487f-8b7d-a534150a58e1.jpg',
}

type TeamMember = {
  id: number
  name: string
  role: string
  meta?: string | null
  profile_url?: string | null
}

export default function Page() {
  const [members, setMembers] = useState<TeamMember[]>([])

  useEffect(() => {
    let active = true
    fetch('/api/public/team-members')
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

  const executiveTeam = useMemo(() => members.slice(0, 2), [members])
  const areaTeam = useMemo(() => members.slice(2), [members])

  return (
    <article className="lead-page" data-node-id="12:547">
      <section className="team-hero">
        <img src={teamAssets.hero} alt="LEAD Ulima Team" />
        <div className="team-hero-overlay">
          <div className="hero-divider-row">
            <span />
            <p className="kicker">Conoce a</p>
            <span />
          </div>
          <h1>Nuestro Equipo</h1>
          <p>Las personas que hacen posible la transformacion de LEAD Ulima.</p>
          <div className="hero-progress">
            <span />
            <span className="is-active" />
            <span />
          </div>
        </div>
      </section>

      <section className="section-gap">
        <SectionHeading title="Liderazgo Ejecutivo" center />
        <div className="exec-grid">
          {executiveTeam.map((leader) => (
            <article className="exec-card" key={leader.id}>
              <div className="avatar-lg" />
              <span className="chip">{leader.role}</span>
              <h3>{leader.name}</h3>
              <p>{leader.meta || 'Direccion General'}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="section-gap">
        <SectionHeading
          title="Equipo General"
          description="Miembros y coordinaciones activas del capitulo LEAD Ulima."
          center
        />
        <div className="area-stack">
          <article className="area-card area-rose">
            <div className="area-title-row">
              <h3>Coordinaciones</h3>
            </div>
            <div className="volunteer-grid">
              {areaTeam.map((member) => (
                <article key={member.id} className="volunteer-card">
                  <div className="avatar-sm" />
                  <p>{member.name}</p>
                </article>
              ))}
            </div>
          </article>
        </div>
      </section>

      <HomeFooter />
    </article>
  )
}
