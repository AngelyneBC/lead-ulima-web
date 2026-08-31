'use client'

import React, { useRef, useState } from 'react'
import { FaVolumeHigh, FaVolumeXmark } from 'react-icons/fa6'

interface ExperienciaHeroProps {
  scrollY?: number
}

export function ExperienciaHero({ scrollY = 0 }: ExperienciaHeroProps) {
  const [isMuted, setIsMuted] = useState(true)
  const videoRef = useRef<HTMLVideoElement>(null)

  const toggleSound = () => {
    if (videoRef.current) {
      videoRef.current.muted = !videoRef.current.muted
      setIsMuted(videoRef.current.muted)
    }
  }

  // Parallax suave sobre el hero
  const parallaxOffset = scrollY * 0.08

  return (
    <section
      className="experiencia-hero"
      style={{
        transform: `translateY(${parallaxOffset}px)`,
      }}
    >
      {/* Fondo ambiental con haz de luz */}
      <div className="hero-cyber-ambient" aria-hidden="true">
        <div className="ambient-beam beam-1" />
        <div className="ambient-beam beam-2" />
      </div>

      {/* Partículas de luz flotando en el fondo */}
      <div className="experiencia-particles" aria-hidden="true">
        <span className="exp-particle exp-particle-1" />
        <span className="exp-particle exp-particle-2" />
        <span className="exp-particle exp-particle-3" />
        <span className="exp-particle exp-particle-4" />
      </div>

      {/* ── COLUMNA IZQUIERDA: Texto del Hero ── */}
      <div className="experiencia-hero-content">
        {/* Eyebrow con punto pulsante animado */}
        <span className="experiencia-eyebrow">
          <span className="experiencia-eyebrow-dot" aria-hidden="true" />
          LO QUE SE VIVE EN LEAD
        </span>

        {/* Título grande con animación de entrada */}
        <h1 className="experiencia-title">
          Experiencia Lead
        </h1>

        {/* Subtítulo */}
        <p className="experiencia-subtitle">
          Relatos reales de talleres, visitas, mentorías y momentos que marcan el crecimiento de cada miembro. Cada historia es el reflejo de nuestro propósito en acción.
        </p>

        {/* Botón Explorar Historias */}
        <div className="hero-cta-group" style={{ marginBottom: 0 }}>
          <a href="#historias" className="exp-cta-btn">
            <span>Explorar historias</span>
          </a>
        </div>

        {/* Badges de estadísticas escalonados con glow */}
        <div className="experiencia-stats-strip">
          <div className="experiencia-stat-item">
            <strong>+60</strong>
            <span>Historias reales</span>
          </div>
          <div className="experiencia-stat-item">
            <strong>100%</strong>
            <span>Impacto estudiantil</span>
          </div>
          <div className="experiencia-stat-item">
            <strong>3</strong>
            <span>Pilares activos</span>
          </div>
        </div>
      </div>

      {/* ── COLUMNA DERECHA: Video vertical con marco flotante y glow ── */}
      <div className="experiencia-video-col">
        {/* Glow backdrop animado y pulsante */}
        <div className="video-glow-backdrop" aria-hidden="true" />

        {/* Marco con estética de bordes y elevación 3D */}
        <div className="vertical-video-frame">
          <div className="vertical-video-inner">
            <span className="video-frame-badge">
              Testimonio
            </span>

            <video
              ref={videoRef}
              className="vertical-video-element"
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
            >
              <source src="https://res.cloudinary.com/r9rmay8w/video/upload/v1788136708/QUE_ES_LEAD_1__compressed.mp4" type="video/mp4" />
              Tu navegador no soporta el tag de video.
            </video>

            <div className="video-frame-overlay" />

            {/* Botón interactivo de audio */}
            <button
              type="button"
              className="video-sound-toggle"
              onClick={toggleSound}
              aria-label={isMuted ? 'Activar sonido del video' : 'Silenciar video'}
              title={isMuted ? 'Activar sonido' : 'Silenciar'}
            >
              {isMuted ? <FaVolumeXmark aria-hidden="true" /> : <FaVolumeHigh aria-hidden="true" />}
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
