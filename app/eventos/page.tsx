"use client"

import { useEffect, useMemo, useState } from 'react'
import { PageIntro } from '@/components/PageIntro'
import { FaArrowRight, FaCalendarDays, FaLocationDot } from 'react-icons/fa6'
import { HomeFooter } from '@/components/home/HomeFooter'

type LumaEvent = {
  id: string
  title: string
  location?: string | null
  date?: string | null
  url?: string | null
  coverImage?: string | null
}

type MappedEvent = LumaEvent & {
  status: 'PROXIMO' | 'REALIZADO'
  dateText: string
}

export default function Page() {
  const [events, setEvents] = useState<LumaEvent[]>([])
  const [filter, setFilter] = useState<'ALL' | 'UPCOMING' | 'PAST'>('ALL')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [now] = useState(() => Date.now())

  useEffect(() => {
    let active = true
    fetch('/api/luma-events')
      .then((res) => (res.ok ? res.json() : Promise.reject(res.status)))
      .then((data: LumaEvent[]) => {
        if (active) {
          setEvents(Array.isArray(data) ? data : [])
          setLoading(false)
        }
      })
      .catch(() => {
        if (active) {
          setError(true)
          setLoading(false)
        }
      })

    return () => {
      active = false
    }
  }, [])

  const mappedEvents = useMemo<MappedEvent[]>(() => {
    return events.map((event) => {
      const timeValue = event.date ? new Date(event.date).getTime() : 0
      const isUpcoming = !!event.date && timeValue >= now
      return {
        ...event,
        status: isUpcoming ? ('PROXIMO' as const) : ('REALIZADO' as const),
        dateText: event.date
          ? new Date(event.date).toLocaleDateString('es-PE', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          })
          : 'Fecha por confirmar',
      }
    })
  }, [events, now])

  const filteredEvents = useMemo(
    () =>
      mappedEvents.filter((ev) => {
        if (filter === 'UPCOMING') return ev.status === 'PROXIMO'
        if (filter === 'PAST') return ev.status === 'REALIZADO'
        return true
      }),
    [mappedEvents, filter]
  )

  return (
    <article className="lead-page" data-node-id="12:1060">
      <PageIntro
        title="Nuestros Eventos"
        description="Experiencias transformadoras que desarrollan líderes."
        className="events-page-intro"
      >
        {/* MASCOTA EVENTOS - FESTIVA CON LENTES Y DADO LEAD (PET 3) */}
        <div className="event-pet-badge" aria-hidden="true" title="¡Vamos con todo a los eventos LEAD!">
          <img
            src="/assets/pet/pet3.png"
            alt="Mascota festiva con lentes y dado LEAD"
            className="event-pet-img"
          />
        </div>

        <div className="filter-row">
          <button
            className={`filter-btn ${filter === 'ALL' ? 'is-active' : ''}`}
            type="button"
            onClick={() => setFilter('ALL')}
          >
            Todos
          </button>
          <button
            className={`filter-btn ${filter === 'UPCOMING' ? 'is-active' : ''}`}
            type="button"
            onClick={() => setFilter('UPCOMING')}
          >
            Próximos
          </button>
          <button
            className={`filter-btn ${filter === 'PAST' ? 'is-active' : ''}`}
            type="button"
            onClick={() => setFilter('PAST')}
          >
            Pasados
          </button>
        </div>
      </PageIntro>

      <section className="events-grid section-gap">
        {loading && (
          <p style={{ color: 'rgba(255,255,255,0.55)', textAlign: 'center', gridColumn: '1/-1' }}>
            Cargando eventos desde Luma…
          </p>
        )}

        {!loading && error && (
          <p style={{ color: '#ff6b8a', textAlign: 'center', gridColumn: '1/-1' }}>
            No se pudieron cargar los eventos. Intenta más tarde.
          </p>
        )}

        {!loading && !error && filteredEvents.length === 0 && (
          <p style={{ color: 'rgba(255,255,255,0.55)', textAlign: 'center', gridColumn: '1/-1' }}>
            No hay eventos en esta categoría.
          </p>
        )}

        {filteredEvents.map((event) => (
          <article className="event-card" key={event.id}>
            <div className="event-image">
              {event.coverImage ? (
                <img
                  src={event.coverImage}
                  alt={event.title}
                  className="event-image-cover"
                />
              ) : (
                <div className="event-image-placeholder">
                  <span style={{ fontSize: '3rem', opacity: 0.35 }}>🗓️</span>
                </div>
              )}
              <span className={`badge ${event.status === 'PROXIMO' ? 'upcoming' : 'done'}`}>
                {event.status === 'PROXIMO' ? 'PRÓXIMO' : 'REALIZADO'}
              </span>
            </div>

            <div className="event-content">
              <h3>{event.title}</h3>

              <ul className="event-meta-list">
                <li>
                  <FaCalendarDays aria-hidden="true" />
                  <span>{event.dateText}</span>
                </li>
                <li>
                  <FaLocationDot aria-hidden="true" />
                  <span>{event.location || 'Universidad de Lima'}</span>
                </li>
              </ul>
              {event.url ? (
                <a
                  href={event.url}
                  target="_blank"
                  rel="noreferrer"
                  className={`event-cta ${event.status === 'PROXIMO' ? 'event-cta--upcoming' : 'event-cta--done'}`}
                >
                  <span>{event.status === 'PROXIMO' ? 'Registrarme' : 'Ver en Luma'}</span>
                  <FaArrowRight aria-hidden="true" />
                </a>
              ) : (
                <button
                  type="button"
                  className={`event-cta ${event.status === 'PROXIMO' ? 'event-cta--upcoming' : 'event-cta--done'}`}
                >
                  <span>{event.status === 'PROXIMO' ? 'Registrarme' : 'Ver Galería'}</span>
                  <FaArrowRight aria-hidden="true" />
                </button>
              )}
            </div>
          </article>
        ))}
      </section>

      <HomeFooter />
    </article>
  )
}
