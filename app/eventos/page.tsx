"use client"

import { useEffect, useMemo, useState } from 'react'
import { PageIntro } from '@/components/PageIntro'
import { FaArrowRight, FaCalendarDays, FaClock, FaLocationDot } from 'react-icons/fa6'
import { HomeFooter } from '@/components/home/HomeFooter'

type EventItem = {
  id: number
  category?: string | null
  title: string
  description?: string | null
  date?: string | null
  location?: string | null
  image?: string | null
}

export default function Page() {
  const [events, setEvents] = useState<EventItem[]>([])
  const [filter, setFilter] = useState<'ALL' | 'UPCOMING' | 'PAST'>('ALL')
  const [now, setNow] = useState<number>(0)

  useEffect(() => {
    let active = true
    fetch('/api/public/events')
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (active && Array.isArray(data)) {
          setEvents(data)
          setNow(Date.now())
        }
      })
      .catch(() => {
        if (active) setEvents([])
      })

    return () => {
      active = false
    }
  }, [])

  const mappedEvents = useMemo(() => {
    return events.map((event) => {
      const timeValue = event.date ? new Date(event.date).getTime() : 0
      const isUpcoming = !!event.date && timeValue >= now
      return {
        ...event,
        type: event.category || 'Evento',
        status: isUpcoming ? ('PROXIMO' as const) : ('REALIZADO' as const),
        dateText: event.date ? new Date(event.date).toLocaleDateString('es-PE') : 'Fecha por confirmar',
      }
    })
  }, [events, now])

  const filteredEvents = mappedEvents.filter((event) => {
    if (filter === 'UPCOMING') return event.status === 'PROXIMO'
    if (filter === 'PAST') return event.status === 'REALIZADO'
    return true
  })

  return (
    <article className="lead-page" data-node-id="12:1060">
      <PageIntro
        title="Nuestros Eventos"
        description="Experiencias transformadoras que desarrollan lideres."
      >
        <div className="filter-row">
          <button className={`filter-btn ${filter === 'ALL' ? 'is-active' : ''}`} type="button" onClick={() => setFilter('ALL')}>
            Todos
          </button>
          <button className={`filter-btn ${filter === 'UPCOMING' ? 'is-active' : ''}`} type="button" onClick={() => setFilter('UPCOMING')}>
            Proximos
          </button>
          <button className={`filter-btn ${filter === 'PAST' ? 'is-active' : ''}`} type="button" onClick={() => setFilter('PAST')}>
            Pasados
          </button>
        </div>
      </PageIntro>

      <section className="events-grid section-gap">
        {filteredEvents.map((event) => (
          <article className="event-card" key={event.id}>
            <div className="event-image">
              {event.image ? <img src={event.image} alt={event.title} /> : null}
              <span className={`badge ${event.status === 'PROXIMO' ? 'upcoming' : 'done'}`}>
                {event.status}
              </span>
              <span className="event-type">{event.type}</span>
            </div>
            <div className="event-content">
              <h3>{event.title}</h3>
              <p>{event.description || 'Proximamente compartiremos mas detalles de este evento.'}</p>
              <ul className="event-meta-list">
                <li>
                  <FaCalendarDays aria-hidden="true" />
                  <span>{event.dateText}</span>
                </li>
                <li>
                  <FaClock aria-hidden="true" />
                  <span>{event.status === 'PROXIMO' ? 'Proximo' : 'Realizado'}</span>
                </li>
                <li>
                  <FaLocationDot aria-hidden="true" />
                  <span>{event.location || 'Ubicacion por confirmar'}</span>
                </li>
              </ul>
              <button
                type="button"
                className={`event-cta ${event.status === 'PROXIMO' ? 'event-cta--upcoming' : 'event-cta--done'}`}
              >
                <span>{event.status === 'PROXIMO' ? 'Registrarme' : 'Ver Galeria'}</span>
                <FaArrowRight aria-hidden="true" />
              </button>
            </div>
          </article>
        ))}
      </section>

      <HomeFooter />
    </article>
  )
}
