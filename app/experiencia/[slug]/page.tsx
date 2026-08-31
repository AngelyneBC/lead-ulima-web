'use client'

import React, { useEffect, useState, FormEvent } from 'react'
import { useParams } from 'next/navigation'
import { HomeFooter } from '@/components/home/HomeFooter'
import { ScrollReveal } from '@/components/ScrollReveal'

import { formatRichText } from '@/lib/richText'

type Experiencia = {
  id: number
  slug: string
  titulo: string
  tipo: string
  fecha: string
  resumen: string
  contenido: string
  imagen_principal?: string | null
  video_url?: string | null
}

type Comentario = {
  id: number
  nombre: string
  contenido: string
  created_at: string
}

export default function ExperienciaSlugPage() {
  const params = useParams()
  const slug = params?.slug as string

  const [exp, setExp] = useState<Experiencia | null>(null)
  const [loading, setLoading] = useState(true)
  const [comentarios, setComentarios] = useState<Comentario[]>([])
  const [commentName, setCommentName] = useState('')
  const [commentContent, setCommentContent] = useState('')
  const [sending, setSending] = useState(false)
  const [commentSuccess, setCommentSuccess] = useState(false)
  const [commentError, setCommentError] = useState('')

  // Fetch experiencia
  useEffect(() => {
    if (!slug) return
    fetch(`/api/public/experiencias`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          const found = data.find((e: Experiencia) => e.slug === slug)
          setExp(found || null)
          if (found) {
            // Fetch comentarios
            fetch(`/api/public/comentarios?experiencia_id=${found.id}`)
              .then((r) => r.json())
              .then((c) => { if (Array.isArray(c)) setComentarios(c) })
              .catch(() => {})
          }
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [slug])

  const handleSubmitComment = async (e: FormEvent) => {
    e.preventDefault()
    if (!exp || !commentName.trim() || !commentContent.trim()) return

    setSending(true)
    setCommentError('')
    setCommentSuccess(false)

    try {
      const res = await fetch('/api/public/comentarios', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          experiencia_id: exp.id,
          nombre: commentName.trim(),
          contenido: commentContent.trim(),
        }),
      })

      if (!res.ok) throw new Error('Error al enviar')

      setCommentSuccess(true)
      setCommentName('')
      setCommentContent('')
    } catch {
      setCommentError('No se pudo enviar tu comentario. Inténtalo de nuevo.')
    } finally {
      setSending(false)
    }
  }

  const fechaFormatted = (() => {
    if (!exp?.fecha) return ''
    try {
      const d = new Date(exp.fecha)
      return d.toLocaleDateString('es-PE', { year: 'numeric', month: 'long', day: 'numeric' })
    } catch {
      return exp.fecha
    }
  })()

  if (loading) {
    return (
      <article className="lead-page">
        <div className="blog-loading">
          <div className="experiencias-loading-spinner" />
          <p>Cargando...</p>
        </div>
      </article>
    )
  }

  if (!exp) {
    return (
      <article className="lead-page">
        <div className="blog-not-found">
          <h1>Experiencia no encontrada</h1>
          <p>La experiencia que buscas no existe o no está publicada.</p>
          <a href="/experiencia" className="blog-back-link">
            ← Volver a experiencias
          </a>
        </div>
      </article>
    )
  }

  return (
    <article className="lead-page">
      {/* ── HERO DEL POST ── */}
      <section className="blog-hero">
        {exp.imagen_principal && (
          <div className="blog-hero-img-wrapper">
            <img
              src={exp.imagen_principal}
              alt={exp.titulo}
              className="blog-hero-img"
            />
            <div className="blog-hero-img-gradient" />
          </div>
        )}
        <div className="blog-hero-content">
          <a href="/experiencia" className="blog-back-link">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path d="M13 15l-5-5 5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            Todas las experiencias
          </a>
          <div className="blog-hero-meta">
            <span className="blog-hero-tag">{exp.tipo}</span>
            <span className="blog-hero-date">{fechaFormatted}</span>
          </div>
          <h1 className="blog-hero-title">{exp.titulo}</h1>
          <p className="blog-hero-resumen">{exp.resumen}</p>
        </div>
      </section>

      {/* ── CONTENIDO DEL POST ── */}
      <section className="blog-content-section">
        <ScrollReveal>
          <div className="blog-content-body">
            {/* Video embed si existe */}
            {exp.video_url && (
              <div className="blog-video-wrapper">
                <iframe
                  src={exp.video_url}
                  title={exp.titulo}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            )}

            {/* Contenido del artículo enriquecido */}
            <div
              className="blog-article-text"
              dangerouslySetInnerHTML={{ __html: formatRichText(exp.contenido) }}
            />
          </div>
        </ScrollReveal>
      </section>

      {/* ── SECCIÓN DE COMENTARIOS ── */}
      <section className="blog-comments-section">
        <ScrollReveal>
          <div className="blog-comments-container">
            <h2 className="blog-comments-title">
              Comentarios
              {comentarios.length > 0 && (
                <span className="blog-comments-count">{comentarios.length}</span>
              )}
            </h2>

            {/* Lista de comentarios aprobados */}
            {comentarios.length > 0 ? (
              <div className="blog-comments-list">
                {comentarios.map((c) => (
                  <div key={c.id} className="blog-comment">
                    <div className="blog-comment-avatar">
                      {(c.nombre || 'A')[0].toUpperCase()}
                    </div>
                    <div className="blog-comment-body">
                      <div className="blog-comment-header">
                        <span className="blog-comment-name">{c.nombre}</span>
                        <span className="blog-comment-date">
                          {new Date(c.created_at).toLocaleDateString('es-PE', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                          })}
                        </span>
                      </div>
                      <p className="blog-comment-text">{c.contenido}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="blog-comments-empty">
                Sé el primero en dejar un comentario.
              </p>
            )}

            {/* Formulario de nuevo comentario */}
            <div className="blog-comment-form-wrapper">
              <h3 className="blog-comment-form-title">Deja tu comentario</h3>

              {commentSuccess ? (
                <div className="blog-comment-success">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.5"/>
                    <path d="M8 12l3 3 5-6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  <div>
                    <strong>¡Gracias por tu comentario!</strong>
                    <p>Tu comentario fue enviado y será revisado antes de publicarse.</p>
                  </div>
                </div>
              ) : (
                <form className="blog-comment-form" onSubmit={handleSubmitComment}>
                  <div className="blog-comment-form-group">
                    <label htmlFor="comment-name">Tu nombre</label>
                    <input
                      id="comment-name"
                      type="text"
                      value={commentName}
                      onChange={(e) => setCommentName(e.target.value)}
                      placeholder="Nombre completo"
                      required
                      maxLength={100}
                    />
                  </div>
                  <div className="blog-comment-form-group">
                    <label htmlFor="comment-content">Comentario</label>
                    <textarea
                      id="comment-content"
                      value={commentContent}
                      onChange={(e) => setCommentContent(e.target.value)}
                      placeholder="Escribe tu comentario aquí..."
                      required
                      rows={4}
                      maxLength={1000}
                    />
                  </div>
                  {commentError && (
                    <p className="blog-comment-error">{commentError}</p>
                  )}
                  <button
                    type="submit"
                    className="blog-comment-submit"
                    disabled={sending || !commentName.trim() || !commentContent.trim()}
                  >
                    {sending ? 'Enviando...' : 'Enviar comentario'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </ScrollReveal>
      </section>

      {/* ── FOOTER ── */}
      <HomeFooter />
    </article>
  )
}
