"use client"

import { FormEvent, useCallback, useEffect, useRef, useState } from 'react'
import {
  FaTrash,
  FaCheck,
  FaTimes,
  FaExternalLinkAlt,
  FaComments,
  FaBookOpen,
  FaBold,
  FaItalic,
  FaListUl,
  FaListOl,
  FaQuoteRight,
  FaLink,
  FaMinus,
  FaEye,
  FaEdit,
  FaFileAlt
} from 'react-icons/fa'
import { formatRichText } from '@/lib/richText'

type ExperienciaRecord = {
  id?: number
  slug?: string
  titulo?: string
  tipo?: string
  fecha?: string
  resumen?: string
  contenido?: string
  imagen_principal?: string | null
  video_url?: string | null
  publicado?: boolean
  created_at?: string
  updated_at?: string
}

type ComentarioRecord = {
  id: number
  experiencia_id: number
  nombre: string
  contenido: string
  aprobado: boolean
  created_at: string
  experiencia_titulo?: string
  experiencia_slug?: string
}

const CATEGORIAS_EXPERIENCIA = [
  { value: 'taller', label: 'Taller' },
  { value: 'networking', label: 'Networking' },
  { value: 'hackathon', label: 'Hackathon' },
  { value: 'voluntariado', label: 'Voluntariado' },
  { value: 'visita', label: 'Visita Técnica' },
  { value: 'charla', label: 'Charla' },
  { value: 'competencia', label: 'Competencia' },
  { value: 'gala', label: 'Gala' },
  { value: 'induccion', label: 'Inducción' },
  { value: 'proyecto', label: 'Proyecto' },
  { value: 'otro', label: 'Otro' },
] as const

const emptyExperiencia: ExperienciaRecord = {
  slug: '',
  titulo: '',
  tipo: 'taller',
  fecha: new Date().toISOString().split('T')[0],
  resumen: '',
  contenido: '',
  imagen_principal: '',
  video_url: '',
  publicado: true,
}

function generateSlug(text: string): string {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9 -]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
}

export default function AdminExperienciasPage() {
  const [tab, setTab] = useState<'experiencias' | 'borradores' | 'comentarios'>('experiencias')
  const [accessKey, setAccessKey] = useState('')
  const [authenticated, setAuthenticated] = useState(false)
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

 
  const [experiencias, setExperiencias] = useState<ExperienciaRecord[]>([])
  const [formExp, setFormExp] = useState<ExperienciaRecord>(emptyExperiencia)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [showPreview, setShowPreview] = useState(false)

 
  const textareaRef = useRef<HTMLTextAreaElement>(null)

 
  const [comentarios, setComentarios] = useState<ComentarioRecord[]>([])
  const [commentFilter, setCommentFilter] = useState<'all' | 'pending' | 'approved'>('pending')

 
  useEffect(() => {
    const stored = typeof window !== 'undefined' ? localStorage.getItem('marketing_access_key') || localStorage.getItem('admin_access_key') : null
    if (stored) {
      setAccessKey(stored)
      setAuthenticated(true)
    }
  }, [])

 
  const loadExperiencias = useCallback(async () => {
    if (!accessKey) return
    try {
      const res = await fetch('/api/admin/experiencias', {
        headers: { Authorization: `Bearer ${accessKey.trim()}` },
      })
      if (res.status === 403) throw new Error('Clave de acceso inválida')
      if (!res.ok) throw new Error('Error al cargar experiencias')
      const data = await res.json()
      setExperiencias(Array.isArray(data) ? data : [])
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Error inesperado')
    }
  }, [accessKey])

 
  const loadComentarios = useCallback(async () => {
    if (!accessKey) return
    try {
      const res = await fetch('/api/admin/comentarios', {
        headers: { Authorization: `Bearer ${accessKey.trim()}` },
      })
      if (res.status === 403) throw new Error('Clave de acceso inválida')
      if (!res.ok) throw new Error('Error al cargar comentarios')
      const data = await res.json()
      setComentarios(Array.isArray(data) ? data : [])
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Error inesperado')
    }
  }, [accessKey])

 
  useEffect(() => {
    if (!authenticated) return
    setLoading(true)
    setError('')
    const p = (tab === 'experiencias' || tab === 'borradores') ? loadExperiencias() : loadComentarios()
    p.finally(() => setLoading(false))
  }, [tab, authenticated, loadExperiencias, loadComentarios])

  const doLogin = (e: FormEvent) => {
    e.preventDefault()
    if (!accessKey.trim()) {
      setError('Ingresa la clave de acceso')
      return
    }
    localStorage.setItem('marketing_access_key', accessKey.trim())
    setAuthenticated(true)
    setError('')
    setMessage('Sesión iniciada.')
  }

  const doLogout = () => {
    localStorage.removeItem('marketing_access_key')
    localStorage.removeItem('admin_access_key')
    setAuthenticated(false)
    setAccessKey('')
    setMessage('')
    setError('')
  }

 
  const handleTituloChange = (val: string) => {
    setFormExp((prev) => ({
      ...prev,
      titulo: val,
      slug: !editingId ? generateSlug(val) : prev.slug,
    }))
  }

  const handleEditExperiencia = (item: ExperienciaRecord) => {
    setEditingId(Number(item.id))
    setFormExp({
      slug: item.slug || '',
      titulo: item.titulo || '',
      tipo: item.tipo || 'taller',
      fecha: item.fecha ? String(item.fecha).split('T')[0] : '',
      resumen: item.resumen || '',
      contenido: item.contenido || '',
      imagen_principal: item.imagen_principal || '',
      video_url: item.video_url || '',
      publicado: Boolean(item.publicado),
    })
    setShowPreview(false)
    setTab('experiencias')
    window.scrollTo({ top: 0, behavior: 'smooth' })
    setMessage(`Editando entrada #${item.id}. Al guardar se actualizará en la base de datos.`)
  }

  const handleCancelEdit = () => {
    setEditingId(null)
    setFormExp(emptyExperiencia)
    setShowPreview(false)
    setError('')
    setMessage('')
  }

 
  const isFormValid = Boolean(
    formExp.titulo?.trim() &&
    formExp.slug?.trim() &&
    formExp.tipo?.trim() &&
    formExp.fecha?.trim() &&
    formExp.resumen?.trim() &&
    formExp.contenido?.trim()
  )

  const handleSubmitExperiencia = async (e: FormEvent) => {
    e.preventDefault()
    if (!isFormValid) {
      setError('Por favor completa todos los campos obligatorios antes de guardar.')
      return
    }

    setSaving(true)
    setError('')
    setMessage('')

    try {
      const method = editingId ? 'PUT' : 'POST'
      const payload = {
        ...formExp,
        id: editingId || undefined,
      }

      const res = await fetch('/api/admin/experiencias', {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessKey.trim()}`,
        },
        body: JSON.stringify(payload),
      })

      if (res.status === 403) throw new Error('Credenciales inválidas')
      if (!res.ok) {
        const d = await res.json().catch(() => ({}))
        throw new Error(d.error || 'Error al guardar')
      }

      await loadExperiencias()
      handleCancelEdit()
      setMessage(
        editingId
          ? (formExp.publicado ? `Entrada #${editingId} actualizada y publicada.` : `Entrada #${editingId} como borrador`)
          : (formExp.publicado ? 'Nueva entrada guardada y publicada.' : 'Nueva entrada guardada como borrador')
      )
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Error inesperado')
    } finally {
      setSaving(false)
    }
  }

  const handleDeleteExperiencia = async (id: number) => {
    if (!window.confirm('¿Seguro que deseas eliminar esta entrada? Esta acción no se puede deshacer.')) return
    setSaving(true)
    setError('')
    setMessage('')
    try {
      const res = await fetch('/api/admin/experiencias', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessKey.trim()}`,
        },
        body: JSON.stringify({ id }),
      })
      if (!res.ok) {
        const d = await res.json().catch(() => ({}))
        throw new Error(d.error || 'No se pudo eliminar la entrada')
      }
      await loadExperiencias()
      if (editingId === id) handleCancelEdit()
      setMessage('Entrada eliminada de la base de datos.')
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Error al eliminar')
    } finally {
      setSaving(false)
    }
  }

 
  const insertFormatting = (prefix: string, suffix: string = '', defaultText: string = '') => {
    const textarea = textareaRef.current
    if (!textarea) return

    const start = textarea.selectionStart
    const end = textarea.selectionEnd
    const currentText = formExp.contenido || ''
    const selectedText = currentText.substring(start, end) || defaultText

    const newText =
      currentText.substring(0, start) +
      prefix +
      selectedText +
      suffix +
      currentText.substring(end)

    setFormExp((prev) => ({ ...prev, contenido: newText }))

    setTimeout(() => {
      textarea.focus()
      const newCursorPos = start + prefix.length + selectedText.length
      textarea.setSelectionRange(newCursorPos, newCursorPos)
    }, 10)
  }

  const insertHeading = (level: number) => {
    const hashes = '#'.repeat(level) + ' '
    insertFormatting(`\n${hashes}`, '', `Título H${level}`)
  }

 
  const handleToggleAprobado = async (id: number, currentStatus: boolean) => {
    setError('')
    setMessage('')
    try {
      const res = await fetch('/api/admin/comentarios', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessKey.trim()}`,
        },
        body: JSON.stringify({ id, aprobado: !currentStatus }),
      })
      if (!res.ok) {
        const d = await res.json().catch(() => ({}))
        throw new Error(d.error || 'Error al actualizar estado')
      }
      await loadComentarios()
      setMessage(!currentStatus ? 'Comentario aprobado y visible públicamente.' : 'Comentario ocultado.')
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Error inesperado')
    }
  }

  const handleDeleteComentario = async (id: number) => {
    if (!window.confirm('¿Eliminar este comentario permanentemente?')) return
    setError('')
    setMessage('')
    try {
      const res = await fetch('/api/admin/comentarios', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessKey.trim()}`,
        },
        body: JSON.stringify({ id }),
      })
      if (!res.ok) {
        const d = await res.json().catch(() => ({}))
        throw new Error(d.error || 'No se pudo eliminar el comentario')
      }
      await loadComentarios()
      setMessage('Comentario eliminado correctamente.')
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Error inesperado al eliminar el comentario')
    }
  }

 
  const publicacionesList = experiencias.filter((e) => Boolean(e.publicado))
  const borradoresList = experiencias.filter((e) => !e.publicado)

 
  const filteredComentarios = comentarios.filter((c) => {
    if (commentFilter === 'pending') return !c.aprobado
    if (commentFilter === 'approved') return c.aprobado
    return true
  })

  const pendingCount = comentarios.filter((c) => !c.aprobado).length

  if (!authenticated) {
    return (
      <article className="admin-page">
        <section className="admin-login-container">
          <div className="admin-login-card">
            <h2>Panel de Marketing & Blog</h2>
            <p>Ingresa tu clave de acceso para redactar publicaciones y moderar comentarios.</p>
            <form className="admin-login-form" onSubmit={doLogin}>
              <div className="form-group">
                <label htmlFor="access-key">Clave de Acceso</label>
                <input
                  id="access-key"
                  type="password"
                  value={accessKey}
                  onChange={(e) => setAccessKey(e.target.value)}
                  placeholder="Clave de Marketing o Admin"
                  required
                />
              </div>
              {error ? <p className="text-muted" style={{ color: '#ff6b81' }}>{error}</p> : null}
              <button className="admin-login-btn" type="submit">
                Entrar al Panel
              </button>
            </form>
          </div>
        </section>
      </article>
    )
  }

  return (
    <article className="admin-page">
      <section className="admin-container">
        <header className="admin-header">
          <div className="admin-header-title">
            <h2>Gestión de Experiencias & Blog</h2>
            <p>Redacta y edita publicaciones, revisa borradores y modera los comentarios</p>
          </div>
          <div style={{ display: 'flex', gap: '12px' }}>
            <a
              href="/experiencia"
              target="_blank"
              rel="noreferrer"
              className="admin-logout-btn"
              style={{ background: 'rgba(255,255,255,0.08)', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
            >
              <FaExternalLinkAlt size={12} /> Ver /experiencia
            </a>
            <button className="admin-logout-btn" type="button" onClick={doLogout}>
              Cerrar Sesión
            </button>
          </div>
        </header>

        {}
        <nav className="admin-tabs">
          <button
            type="button"
            className={`admin-tab ${tab === 'experiencias' ? 'active' : ''}`}
            onClick={() => setTab('experiencias')}
          >
            <span className="tab-icon"><FaBookOpen /></span>
            <span className="tab-label">Publicadas ({publicacionesList.length})</span>
          </button>
          <button
            type="button"
            className={`admin-tab ${tab === 'borradores' ? 'active' : ''}`}
            onClick={() => setTab('borradores')}
          >
            <span className="tab-icon"><FaFileAlt /></span>
            <span className="tab-label">
              Borradores ({borradoresList.length})
              {borradoresList.length > 0 && <span className="badge-draft-count">{borradoresList.length}</span>}
            </span>
          </button>
          <button
            type="button"
            className={`admin-tab ${tab === 'comentarios' ? 'active' : ''}`}
            onClick={() => setTab('comentarios')}
          >
            <span className="tab-icon"><FaComments /></span>
            <span className="tab-label">
              Comentarios {pendingCount > 0 && <span className="badge-pending">{pendingCount} pendientes</span>}
            </span>
          </button>
        </nav>

        {}
        {message || error ? (
          <div className={`admin-message-container ${error ? 'error' : 'success'}`} style={{ marginTop: '16px' }}>
            {message && <p className="admin-message success-message">✓ {message}</p>}
            {error && <p className="admin-message error-message">✕ {error}</p>}
          </div>
        ) : null}

        {}
        {tab === 'experiencias' && (
          <section className="admin-content" style={{ marginTop: '20px' }}>
            {}
            <article className="admin-section">
              <div className="section-header">
                <div>
                  <h3>{editingId ? `Editar Entrada #${editingId}` : 'Nueva Entrada'}</h3>
                  <p style={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.6)', margin: '4px 0 0' }}>
                    {editingId ? 'Modificando registro existente.' : 'Creando nuevo registro. Los campos con (*) son obligatorios.'}
                  </p>
                </div>
                {editingId && <span className="editing-badge">ID: {editingId}</span>}
              </div>

              <form className="admin-form" onSubmit={handleSubmitExperiencia}>
                <div className="form-fields-grid">
                  <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                    <label htmlFor="titulo">Título de la Publicación *</label>
                    <input
                      id="titulo"
                      type="text"
                      value={formExp.titulo || ''}
                      onChange={(e) => handleTituloChange(e.target.value)}
                      placeholder="Ej. Workshop de Inteligencia Artificial para Estudiantes"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="slug">Slug (Identificador URL) *</label>
                    <input
                      id="slug"
                      type="text"
                      value={formExp.slug || ''}
                      onChange={(e) => setFormExp((prev) => ({ ...prev, slug: e.target.value }))}
                      placeholder="workshop-ia-estudiantes"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="tipo">Categoría / Tipo de Experiencia *</label>
                    <select
                      id="tipo"
                      value={formExp.tipo || 'taller'}
                      onChange={(e) => setFormExp((prev) => ({ ...prev, tipo: e.target.value }))}
                      required
                      style={{
                        background: 'rgba(2, 12, 65, 0.8)',
                        border: '1px solid rgba(255, 255, 255, 0.14)',
                        borderRadius: '12px',
                        padding: '12px 16px',
                        color: '#fff',
                        fontSize: '0.95rem',
                        cursor: 'pointer',
                        outline: 'none',
                      }}
                    >
                      {CATEGORIAS_EXPERIENCIA.map((cat) => (
                        <option key={cat.value} value={cat.value} style={{ background: '#0a1033', color: '#fff' }}>
                          {cat.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                    <label htmlFor="fecha">Fecha * (Define el orden cronológico en la web)</label>
                    <input
                      id="fecha"
                      type="date"
                      value={formExp.fecha || ''}
                      onChange={(e) => setFormExp((prev) => ({ ...prev, fecha: e.target.value }))}
                      required
                    />
                  </div>

                  <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                    <label htmlFor="imagen_principal">URL de Imagen Principal</label>
                    <input
                      id="imagen_principal"
                      type="text"
                      value={formExp.imagen_principal || ''}
                      onChange={(e) => setFormExp((prev) => ({ ...prev, imagen_principal: e.target.value }))}
                      placeholder="https://... o /assets/figma/LeadHome1.jpg"
                    />
                  </div>

                  <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                    <label htmlFor="video_url">URL de Video Embed (Opcional - YouTube/Vimeo)</label>
                    <input
                      id="video_url"
                      type="text"
                      value={formExp.video_url || ''}
                      onChange={(e) => setFormExp((prev) => ({ ...prev, video_url: e.target.value }))}
                      placeholder="https://www.youtube.com/embed/..."
                    />
                  </div>

                  <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                    <label htmlFor="resumen">Resumen Corto * (Vista previa de la Card)</label>
                    <textarea
                      id="resumen"
                      rows={2}
                      value={formExp.resumen || ''}
                      onChange={(e) => setFormExp((prev) => ({ ...prev, resumen: e.target.value }))}
                      placeholder="Extracto conciso para la tarjeta en /experiencia..."
                      required
                    />
                  </div>

                  {}
                  <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                      <label htmlFor="contenido" style={{ margin: 0 }}>
                        Contenido Completo * (Formato enriquecido)
                      </label>
                      <button
                        type="button"
                        className="btn-preview-toggle"
                        onClick={() => setShowPreview(!showPreview)}
                      >
                        {showPreview ? <><FaEdit /> Modo Edición</> : <><FaEye /> Vista Previa</>}
                      </button>
                    </div>

                    {}
                    <div className="editor-toolbar">
                      <div className="toolbar-group">
                        <button type="button" onClick={() => insertHeading(1)} title="Encabezado H1" className="toolbar-btn">H1</button>
                        <button type="button" onClick={() => insertHeading(2)} title="Encabezado H2" className="toolbar-btn">H2</button>
                        <button type="button" onClick={() => insertHeading(3)} title="Encabezado H3" className="toolbar-btn">H3</button>
                        <button type="button" onClick={() => insertHeading(4)} title="Encabezado H4" className="toolbar-btn">H4</button>
                        <button type="button" onClick={() => insertHeading(5)} title="Encabezado H5" className="toolbar-btn">H5</button>
                        <button type="button" onClick={() => insertHeading(6)} title="Encabezado H6" className="toolbar-btn">H6</button>
                      </div>

                      <div className="toolbar-divider" />

                      <div className="toolbar-group">
                        <button type="button" onClick={() => insertFormatting('**', '**', 'texto en negrita')} title="Negrita" className="toolbar-btn">
                          <FaBold />
                        </button>
                        <button type="button" onClick={() => insertFormatting('*', '*', 'texto en cursiva')} title="Cursiva" className="toolbar-btn">
                          <FaItalic />
                        </button>
                        <button type="button" onClick={() => insertFormatting('> ', '', 'Cita...')} title="Cita" className="toolbar-btn">
                          <FaQuoteRight />
                        </button>
                      </div>

                      <div className="toolbar-divider" />

                      <div className="toolbar-group">
                        <button type="button" onClick={() => insertFormatting('\n- ', '', 'Elemento')} title="Lista con viñetas" className="toolbar-btn">
                          <FaListUl />
                        </button>
                        <button type="button" onClick={() => insertFormatting('\n1. ', '', 'Elemento')} title="Lista numerada" className="toolbar-btn">
                          <FaListOl />
                        </button>
                        <button type="button" onClick={() => insertFormatting('[', '](https://url.com)', 'texto')} title="Enlace" className="toolbar-btn">
                          <FaLink />
                        </button>
                        <button type="button" onClick={() => insertFormatting('\n---\n', '', '')} title="Separador horizontal" className="toolbar-btn">
                          <FaMinus />
                        </button>
                      </div>
                    </div>

                    {showPreview ? (
                      <div className="editor-preview-box">
                        <div
                          className="blog-article-text"
                          dangerouslySetInnerHTML={{ __html: formatRichText(formExp.contenido || '*Sin contenido para previsualizar*') }}
                        />
                      </div>
                    ) : (
                      <textarea
                        ref={textareaRef}
                        id="contenido"
                        rows={12}
                        value={formExp.contenido || ''}
                        onChange={(e) => setFormExp((prev) => ({ ...prev, contenido: e.target.value }))}
                        placeholder="Escribe el contenido aquí usando los botones de formato de arriba..."
                        required
                        className="editor-textarea"
                      />
                    )}
                  </div>

                  {}
                  <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                    <div className="status-selector-card">
                      <div className="status-selector-header">
                        <p>Los borradores permanecen ocultos.</p>
                      </div>
                      <div className="status-radio-group">
                        <label className={`status-radio-option ${formExp.publicado ? 'is-selected is-published' : ''}`}>
                          <input
                            type="radio"
                            name="estado_publicacion"
                            checked={Boolean(formExp.publicado)}
                            onChange={() => setFormExp((prev) => ({ ...prev, publicado: true }))}
                          />
                          <div className="radio-content">
                            <span className="radio-title">Publicar</span>
                          </div>
                        </label>

                        <label className={`status-radio-option ${!formExp.publicado ? 'is-selected is-draft' : ''}`}>
                          <input
                            type="radio"
                            name="estado_publicacion"
                            checked={!formExp.publicado}
                            onChange={() => setFormExp((prev) => ({ ...prev, publicado: false }))}
                          />
                          <div className="radio-content">
                            <span className="radio-title">Borrador</span>
                          </div>
                        </label>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="form-actions" style={{ marginTop: '20px' }}>
                  <button
                    className="btn-primary"
                    type="submit"
                    disabled={saving || !isFormValid}
                    style={{
                      opacity: !isFormValid ? 0.6 : 1,
                      cursor: !isFormValid ? 'not-allowed' : 'pointer',
                    }}
                  >
                    {saving ? 'Guardando' : editingId ? `Guardar Cambios)` : (formExp.publicado ? 'Publicar Entrada' : 'Guardar Borrador')}
                  </button>
                  {editingId && (
                    <button className="btn-secondary" type="button" onClick={handleCancelEdit}>
                      Cancelar Edición
                    </button>
                  )}
                  {!editingId && (
                    <button className="btn-secondary" type="button" onClick={handleCancelEdit}>
                      Limpiar Formulario
                    </button>
                  )}
                </div>
                {!isFormValid && (
                  <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.85rem', marginTop: '10px' }}>
                    * Completa Título, Slug, Tipo, Fecha, Resumen y Contenido para poder enviar.
                  </p>
                )}
              </form>
            </article>

            {}
            <article className="admin-section items-section">
              <div className="section-header">
                <h3>Entradas Publicadas ({publicacionesList.length})</h3>
                <span className="item-count">Visibles al público en /experiencia</span>
              </div>

              {loading ? (
                <div className="admin-placeholder loading">
                  <p>Cargando entradas</p>
                </div>
              ) : publicacionesList.length === 0 ? (
                <div className="admin-placeholder">
                  <p>No hay entradas publicadas aún.</p>
                </div>
              ) : (
                <div className="admin-list">
                  {publicacionesList.map((item) => (
                    <div
                      key={item.id}
                      className={`list-item ${editingId === item.id ? 'editing' : ''}`}
                    >
                      <div className="item-preview">
                        {item.imagen_principal ? (
                          <img
                            className="item-image"
                            src={item.imagen_principal}
                            alt={item.titulo || ''}
                          />
                        ) : (
                          <div className="item-image placeholder">
                            <FaBookOpen />
                          </div>
                        )}
                        <div className="item-info">
                          <div className="item-meta-row">
                            <span className="status-pill published">Publicado</span>
                            <span className="item-meta-tag">{item.tipo}</span>
                            <span className="item-meta-date">{item.fecha ? String(item.fecha).split('T')[0] : ''}</span>
                          </div>
                          <h4>{item.titulo}</h4>
                          <p className="item-slug-text">
                            /experiencia/{item.slug}
                          </p>
                        </div>
                      </div>
                      <div className="item-actions">
                        <a
                          href={`/experiencia/${item.slug}`}
                          target="_blank"
                          rel="noreferrer"
                          className="btn-secondary btn-sm"
                          title="Ver en la web"
                        >
                          <FaExternalLinkAlt size={11} /> Ver
                        </a>
                        <button
                          className="btn-secondary btn-sm"
                          type="button"
                          onClick={() => handleEditExperiencia(item)}
                        >
                          Editar
                        </button>
                        <button
                          className="btn-danger btn-sm"
                          type="button"
                          onClick={() => item.id && handleDeleteExperiencia(item.id)}
                        >
                          Eliminar
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </article>
          </section>
        )}

        {}
        {tab === 'borradores' && (
          <section className="admin-content" style={{ marginTop: '20px' }}>
            <article className="admin-section" style={{ gridColumn: '1 / -1' }}>
              <div className="section-header">
                <div>
                  <h3>Borradores no publicados ({borradoresList.length})</h3>
                  <p style={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.6)', margin: '4px 0 0' }}>
                    Entradas guardadas. Puedes editarlas en cualquier momento y cambiar su estado a &quot;Publicado&quot;.
                  </p>
                </div>
              </div>

              {loading ? (
                <div className="admin-placeholder loading">
                  <p>Cargando borradores...</p>
                </div>
              ) : borradoresList.length === 0 ? (
                <div className="admin-placeholder">
                  <p>No tienes borradores pendientes. Todos los artículos están publicados.</p>
                </div>
              ) : (
                <div className="admin-list">
                  {borradoresList.map((item) => (
                    <div
                      key={item.id}
                      className={`list-item ${editingId === item.id ? 'editing' : ''}`}
                    >
                      <div className="item-preview">
                        {item.imagen_principal ? (
                          <img
                            className="item-image"
                            src={item.imagen_principal}
                            alt={item.titulo || ''}
                          />
                        ) : (
                          <div className="item-image placeholder">
                            <FaFileAlt />
                          </div>
                        )}
                        <div className="item-info">
                          <div className="item-meta-row">
                            <span className="status-pill draft">Borrador</span>
                            <span className="item-meta-tag">{item.tipo}</span>
                            <span className="item-meta-date">{item.fecha ? String(item.fecha).split('T')[0] : ''}</span>
                          </div>
                          <h4>{item.titulo}</h4>
                          <p className="item-slug-text">
                            /experiencia/{item.slug}
                          </p>
                        </div>
                      </div>
                      <div className="item-actions">
                        <button
                          className="btn-primary btn-sm"
                          type="button"
                          onClick={() => handleEditExperiencia(item)}
                        >
                          Editar y Publicar
                        </button>
                        <button
                          className="btn-danger btn-sm"
                          type="button"
                          onClick={() => item.id && handleDeleteExperiencia(item.id)}
                        >
                          Eliminar
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </article>
          </section>
        )}

        {}
        {tab === 'comentarios' && (
          <section className="admin-content" style={{ marginTop: '20px' }}>
            <article className="admin-section" style={{ gridColumn: '1 / -1' }}>
              <div className="section-header" style={{ flexWrap: 'wrap', gap: '12px' }}>
                <div>
                  <h3>Moderación de Comentarios</h3>
                  <p style={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.6)' }}>
                    Los comentarios se muestran en la web cuando los apruebas.
                  </p>
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    className={`filter-btn ${commentFilter === 'pending' ? 'active' : ''}`}
                    onClick={() => setCommentFilter('pending')}
                  >
                    Pendientes ({comentarios.filter((c) => !c.aprobado).length})
                  </button>
                  <button
                    className={`filter-btn ${commentFilter === 'approved' ? 'active' : ''}`}
                    onClick={() => setCommentFilter('approved')}
                  >
                    Aprobados ({comentarios.filter((c) => c.aprobado).length})
                  </button>
                  <button
                    className={`filter-btn ${commentFilter === 'all' ? 'active' : ''}`}
                    onClick={() => setCommentFilter('all')}
                  >
                    Todos ({comentarios.length})
                  </button>
                </div>
              </div>

              {loading ? (
                <div className="admin-placeholder loading">
                  <p>Cargando comentarios...</p>
                </div>
              ) : filteredComentarios.length === 0 ? (
                <div className="admin-placeholder">
                  <p>No hay comentarios en esta sección.</p>
                </div>
              ) : (
                <div className="comments-admin-list">
                  {filteredComentarios.map((c) => (
                    <div
                      key={c.id}
                      className={`comment-admin-card ${c.aprobado ? 'is-approved' : 'is-pending'}`}
                    >
                      <div className="comment-admin-header">
                        <div>
                          <strong className="comment-author-name">{c.nombre}</strong>
                          <span className="comment-post-title">
                            en: <em>{c.experiencia_titulo || `Post #${c.experiencia_id}`}</em>
                          </span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <span className={`status-pill ${c.aprobado ? 'published' : 'draft'}`}>
                            {c.aprobado ? 'Visible al público' : 'Pendiente de aprobación'}
                          </span>
                          <span className="comment-date">
                            {new Date(c.created_at).toLocaleDateString('es-PE', {
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                        </div>
                      </div>

                      <div className="comment-admin-body">
                        <p>{c.contenido}</p>
                      </div>

                      <div className="comment-admin-actions">
                        <button
                          className={`btn-approval ${c.aprobado ? 'btn-unapprove' : 'btn-approve'}`}
                          onClick={() => handleToggleAprobado(c.id, c.aprobado)}
                        >
                          {c.aprobado ? (
                            <>
                              <FaTimes /> Ocultar comentario
                            </>
                          ) : (
                            <>
                              <FaCheck /> Aprobar y Publicar
                            </>
                          )}
                        </button>
                        <button
                          className="btn-danger"
                          onClick={() => handleDeleteComentario(c.id)}
                        >
                          <FaTrash /> Eliminar
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </article>
          </section>
        )}
      </section>
    </article>
  )
}
