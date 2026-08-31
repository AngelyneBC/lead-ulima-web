"use client"

import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react'

type EntityKey =
  | 'team-members'
  | 'events'
  | 'pillars'
  | 'faqs'
  | 'contact-info'
  | 'social-links'
  | 'contact-messages'

type AdminRecord = Record<string, string | number | boolean | null | undefined>

type FieldDef = {
  name: string
  label: string
  type: 'text' | 'textarea' | 'number' | 'datetime-local' | 'checkbox'
}

const entityConfig: Record<
  EntityKey,
  {
    title: string
    icon: string
    publicPath: string
    adminPath: string
    fields: FieldDef[]
    preview: (item: AdminRecord) => { title: string; subtitle: string; image?: string }
  }
> = {
  'team-members': {
    title: 'Equipo',
    icon: '👥',
    publicPath: '/api/public/team-members',
    adminPath: '/api/admin/team-members',
    fields: [
      { name: 'name', label: 'Nombre', type: 'text' },
      { name: 'role', label: 'Cargo', type: 'text' },
      { name: 'meta', label: 'Meta', type: 'text' },
      { name: 'bio', label: 'Bio', type: 'textarea' },
      { name: 'image', label: 'URL Imagen', type: 'text' },
      { name: 'profile_url', label: 'URL Perfil', type: 'text' },
      { name: 'order', label: 'Orden', type: 'number' },
    ],
    preview: (item) => ({
      title: String(item.name || 'Sin nombre'),
      subtitle: String(item.role || 'Sin cargo'),
      image: item.image ? String(item.image) : undefined,
    }),
  },
  events: {
    title: 'Eventos',
    icon: '📅',
    publicPath: '/api/public/events',
    adminPath: '/api/admin/events',
    fields: [
      { name: 'title', label: 'Titulo', type: 'text' },
      { name: 'description', label: 'Descripcion', type: 'textarea' },
      { name: 'image', label: 'URL Imagen', type: 'text' },
      { name: 'date', label: 'Fecha', type: 'datetime-local' },
      { name: 'location', label: 'Ubicacion', type: 'text' },
      { name: 'category', label: 'Categoria', type: 'text' },
      { name: 'order', label: 'Orden', type: 'number' },
      { name: 'published', label: 'Publicado', type: 'checkbox' },
    ],
    preview: (item) => ({
      title: String(item.title || 'Sin titulo'),
      subtitle: String(item.category || 'Evento'),
      image: item.image ? String(item.image) : undefined,
    }),
  },
  pillars: {
    title: 'Pilares',
    icon: '🚀',
    publicPath: '/api/public/pillars',
    adminPath: '/api/admin/pillars',
    fields: [
      { name: 'title', label: 'Titulo', type: 'text' },
      { name: 'description', label: 'Descripcion', type: 'textarea' },
      { name: 'icon', label: 'Icono', type: 'text' },
      { name: 'order', label: 'Orden', type: 'number' },
      { name: 'published', label: 'Publicado', type: 'checkbox' },
    ],
    preview: (item) => ({
      title: String(item.title || 'Sin titulo'),
      subtitle: String(item.description || 'Sin descripcion'),
    }),
  },
  faqs: {
    title: 'FAQs',
    icon: '❓',
    publicPath: '/api/public/faqs',
    adminPath: '/api/admin/faqs',
    fields: [
      { name: 'question', label: 'Pregunta', type: 'text' },
      { name: 'answer', label: 'Respuesta', type: 'textarea' },
      { name: 'order', label: 'Orden', type: 'number' },
      { name: 'published', label: 'Publicado', type: 'checkbox' },
    ],
    preview: (item) => ({
      title: String(item.question || 'Sin pregunta'),
      subtitle: String(item.answer || 'Sin respuesta'),
    }),
  },
  'contact-info': {
    title: 'Info Contacto',
    icon: '☎️',
    publicPath: '/api/public/contact-info',
    adminPath: '/api/admin/contact-info',
    fields: [
      { name: 'type', label: 'Tipo', type: 'text' },
      { name: 'value', label: 'Valor', type: 'text' },
      { name: 'icon', label: 'Icono', type: 'text' },
      { name: 'order', label: 'Orden', type: 'number' },
      { name: 'published', label: 'Publicado', type: 'checkbox' },
    ],
    preview: (item) => ({
      title: String(item.type || 'Sin tipo'),
      subtitle: String(item.value || 'Sin valor'),
    }),
  },
  'social-links': {
    title: 'Redes',
    icon: '🔗',
    publicPath: '/api/public/social-links',
    adminPath: '/api/admin/social-links',
    fields: [
      { name: 'platform', label: 'Plataforma', type: 'text' },
      { name: 'url', label: 'URL', type: 'text' },
      { name: 'handle', label: 'Handle', type: 'text' },
      { name: 'icon', label: 'Icono', type: 'text' },
      { name: 'order', label: 'Orden', type: 'number' },
      { name: 'published', label: 'Publicado', type: 'checkbox' },
    ],
    preview: (item) => ({
      title: String(item.platform || 'Sin plataforma'),
      subtitle: String(item.url || 'Sin URL'),
    }),
  },
  'contact-messages': {
    title: 'Mensajes',
    icon: '📨',
    publicPath: '/api/admin/contact-messages',
    adminPath: '/api/admin/contact-messages',
    fields: [],
    preview: (item) => ({
      title: String(item.subject || 'Sin asunto'),
      subtitle: `${String(item.name || 'Anonimo')} · ${String(item.email || 'Sin email')}`,
    }),
  },
}

const emptyForm: AdminRecord = {}

function formatForInput(field: FieldDef, value: string | number | boolean | null | undefined) {
  if (field.type === 'checkbox') return Boolean(value)
  if (field.type === 'datetime-local') {
    if (!value) return ''
    const date = new Date(String(value))
    if (Number.isNaN(date.getTime())) return ''
    return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16)
  }
  if (field.type === 'number') return value ?? 0
  return value ?? ''
}

function formatForPayload(field: FieldDef, value: string | number | boolean | null | undefined) {
  if (field.type === 'checkbox') return Boolean(value)
  if (field.type === 'number') return Number(value || 0)
  if (field.type === 'datetime-local') return value ? new Date(String(value)).toISOString() : null
  return value === '' ? null : value
}

export default function AdminPage() {
  const [active, setActive] = useState<EntityKey>('team-members')
  const [items, setItems] = useState<Record<EntityKey, AdminRecord[]>>({
    'team-members': [],
    events: [],
    pillars: [],
    faqs: [],
    'contact-info': [],
    'social-links': [],
    'contact-messages': [],
  })
  const [accessKey, setAccessKey] = useState('')
  const [authenticated, setAuthenticated] = useState(false)
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [form, setForm] = useState<AdminRecord>(emptyForm)

  const config = entityConfig[active]

  const resetForm = useCallback(() => {
    const next: AdminRecord = {}
    for (const field of config.fields) {
      next[field.name] = field.type === 'checkbox' ? false : field.type === 'number' ? 0 : ''
    }
    setForm(next)
    setEditingId(null)
  }, [config.fields])

  const loadEntity = useCallback(async (entity: EntityKey) => {
    const entityCfg = entityConfig[entity]
    const isProtected = entityCfg.publicPath.startsWith('/api/admin/')

    const response = await fetch(entityCfg.publicPath, {
      cache: 'no-store',
      headers: isProtected
        ? {
            Authorization: `Bearer ${accessKey.trim()}`,
          }
        : undefined,
    })

    if (!response.ok) {
      if (response.status === 403) {
        throw new Error('Credenciales invalidas. Vuelve a iniciar sesion.')
      }
      throw new Error('No se pudo cargar la data del modulo.')
    }

    const data = await response.json()
    setItems((prev) => ({ ...prev, [entity]: Array.isArray(data) ? data : [] }))
  }, [accessKey])

  useEffect(() => {
    const stored = typeof window !== 'undefined' ? localStorage.getItem('admin_access_key') : null
    if (stored) {
      setAccessKey(stored)
      setAuthenticated(true)
    }
  }, [])

  useEffect(() => {
    if (!authenticated) return

    setLoading(true)
    loadEntity(active)
      .catch((e: unknown) => setError(e instanceof Error ? e.message : 'No se pudo cargar la data del modulo.'))
      .finally(() => setLoading(false))
  }, [active, authenticated, loadEntity])

  useEffect(() => {
    resetForm()
  }, [resetForm])

  const doLogin = (event: FormEvent) => {
    event.preventDefault()
    if (!accessKey.trim()) {
      setError('Ingresa la clave de admin del .env')
      return
    }
    localStorage.setItem('admin_access_key', accessKey.trim())
    setAuthenticated(true)
    setError('')
    setMessage('Sesion iniciada. Ya puedes editar contenido.')
  }

  const doLogout = () => {
    localStorage.removeItem('admin_access_key')
    setAuthenticated(false)
    setAccessKey('')
    setMessage('')
    setError('')
    resetForm()
  }

  const startEdit = (item: AdminRecord) => {
    const next: AdminRecord = {}
    for (const field of config.fields) {
      next[field.name] = formatForInput(field, item[field.name] as string | number | boolean | null | undefined)
    }
    setForm(next)
    setEditingId(Number(item.id))
    setError('')
    setMessage('Editando registro seleccionado.')
  }

  const onChangeField = (field: FieldDef, value: string | number | boolean | null | undefined) => {
    setForm((prev) => ({ ...prev, [field.name]: value }))
  }

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setSaving(true)
    setError('')
    setMessage('')

    try {
      const payload: AdminRecord = {}
      for (const field of config.fields) {
        payload[field.name] = formatForPayload(field, form[field.name] as string | number | boolean | null | undefined)
      }

      const method = editingId ? 'PUT' : 'POST'
      if (editingId) payload.id = editingId

      const response = await fetch(config.adminPath, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessKey.trim()}`,
        },
        body: JSON.stringify(payload),
      })

      if (response.status === 403) {
        throw new Error('Credenciales invalidas. Verifica ADMIN_ACCESS_KEY en .env')
      }
      if (!response.ok) {
        const data = await response.json().catch(() => ({}))
        throw new Error(data.error || 'No se pudo guardar')
      }

      await loadEntity(active)
      resetForm()
      setMessage(editingId ? 'Registro actualizado correctamente.' : 'Registro creado correctamente.')
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Error inesperado al guardar.')
    } finally {
      setSaving(false)
    }
  }

  const onDelete = async (id: number) => {
    const confirmed = window.confirm('¿Eliminar este registro? Esta accion no se puede deshacer.')
    if (!confirmed) return

    setSaving(true)
    setError('')
    setMessage('')
    try {
      const response = await fetch(config.adminPath, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessKey.trim()}`,
        },
        body: JSON.stringify({ id }),
      })

      if (response.status === 403) {
        throw new Error('Credenciales invalidas. Verifica ADMIN_ACCESS_KEY en .env')
      }
      if (!response.ok && response.status !== 204) {
        const data = await response.json().catch(() => ({}))
        throw new Error(data.error || 'No se pudo eliminar')
      }

      await loadEntity(active)
      if (editingId === id) resetForm()
      setMessage('Registro eliminado correctamente.')
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Error inesperado al eliminar.')
    } finally {
      setSaving(false)
    }
  }

  const currentItems = useMemo(() => items[active] || [], [items, active])

  if (!authenticated) {
    return (
      <article className="admin-page">
        <section className="admin-login-container">
          <div className="admin-login-card">
            <h2>Panel Admin</h2>
            <p>Ingresa la clave de administrador definida en tu archivo .env</p>
            <form className="admin-login-form" onSubmit={doLogin}>
              <div className="form-group">
                <label htmlFor="access-key">Clave de Acceso</label>
                <input
                  id="access-key"
                  type="password"
                  value={accessKey}
                  onChange={(e) => setAccessKey(e.target.value)}
                  placeholder="ADMIN_ACCESS_KEY"
                />
              </div>
              {error ? <p className="text-muted">{error}</p> : null}
              <button className="admin-login-btn" type="submit">
                Entrar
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
            <h2>🎛️ Panel de Administración</h2>
            <p>Gestiona el contenido público desde un solo lugar</p>
          </div>
          <div style={{ display: 'flex', gap: '10px' }}>
            <a
              href="/admin/experiencias"
              className="admin-logout-btn"
              style={{
                background: 'linear-gradient(135deg, rgba(239,47,127,0.3), rgba(126,52,160,0.3))',
                borderColor: '#ef2f7f',
                textDecoration: 'none',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              ✨ Blog & Experiencias
            </a>
            <button className="admin-logout-btn" type="button" onClick={doLogout}>
              🚪 Cerrar Sesión
            </button>
          </div>
        </header>

        <nav className="admin-tabs">
          {(Object.keys(entityConfig) as EntityKey[]).map((entity) => (
            <button
              key={entity}
              type="button"
              className={`admin-tab ${entity === active ? 'active' : ''}`}
              onClick={() => setActive(entity)}
              title={entityConfig[entity].title}
            >
              <span className="tab-icon">{entityConfig[entity].icon}</span>
              <span className="tab-label">{entityConfig[entity].title}</span>
            </button>
          ))}
        </nav>

        <section className="admin-content">
          {/* MESSAGES SECTION */}
          {message || error ? (
            <div className={`admin-message-container ${error ? 'error' : 'success'}`}>
              {message && (
                <p className="admin-message success-message">
                  ✓ {message}
                </p>
              )}
              {error && (
                <p className="admin-message error-message">
                  ✕ {error}
                </p>
              )}
            </div>
          ) : null}

          {/* FORM SECTION */}
          <article className="admin-section">
            <div className="section-header">
              <h3>{config.title}</h3>
              {editingId && <span className="editing-badge">📝 Editando</span>}
            </div>

            {config.fields.length > 0 ? (
              <form className="admin-form" onSubmit={onSubmit}>
                <div className="form-header">
                  <h4>{editingId ? 'Editar Registro' : 'Crear Nuevo Registro'}</h4>
                </div>

                <div className="form-fields-grid">
                  {config.fields.map((field) => (
                    <div className="form-group" key={field.name}>
                      <label htmlFor={field.name}>{field.label}</label>
                      {field.type === 'textarea' ? (
                        <textarea
                          id={field.name}
                          rows={4}
                          value={
                            typeof form[field.name] === 'string' || typeof form[field.name] === 'number'
                              ? (form[field.name] as string | number)
                              : ''
                          }
                          onChange={(e) => onChangeField(field, e.target.value)}
                          placeholder={`Ingresa ${field.label.toLowerCase()}...`}
                        />
                      ) : field.type === 'checkbox' ? (
                        <div className="checkbox-wrapper">
                          <input
                            id={field.name}
                            type="checkbox"
                            checked={Boolean(form[field.name])}
                            onChange={(e) => onChangeField(field, e.target.checked)}
                          />
                          <label htmlFor={field.name} className="checkbox-label">
                            {form[field.name] ? '✓ Habilitado' : '○ Deshabilitado'}
                          </label>
                        </div>
                      ) : (
                        <input
                          id={field.name}
                          type={field.type}
                          value={
                            typeof form[field.name] === 'string' || typeof form[field.name] === 'number'
                              ? (form[field.name] as string | number)
                              : ''
                          }
                          onChange={(e) => onChangeField(field, e.target.value)}
                          placeholder={`Ingresa ${field.label.toLowerCase()}...`}
                        />
                      )}
                    </div>
                  ))}
                </div>

                <div className="form-actions">
                  <button className="btn-primary" type="submit" disabled={saving}>
                    {saving ? '⏳ Guardando...' : editingId ? '💾 Actualizar' : '✨ Crear'}
                  </button>
                  {editingId && (
                    <button className="btn-secondary" type="button" onClick={resetForm}>
                      ✕ Cancelar
                    </button>
                  )}
                  {!editingId && (
                    <button className="btn-secondary" type="button" onClick={resetForm}>
                      🔄 Limpiar
                    </button>
                  )}
                </div>
              </form>
            ) : (
              <div className="admin-placeholder">
                <p>📖 Este módulo es de solo lectura y eliminación</p>
              </div>
            )}
          </article>

          {/* LIST SECTION */}
          <article className="admin-section items-section">
            <div className="section-header">
              <h3>📋 Registros ({currentItems.length})</h3>
              <span className="item-count">{currentItems.length} registros</span>
            </div>

            {loading ? (
              <div className="admin-placeholder loading">
                <p>⏳ Cargando datos...</p>
              </div>
            ) : currentItems.length === 0 ? (
              <div className="admin-placeholder">
                <p>📭 No hay registros en este módulo</p>
              </div>
            ) : (
              <>
                <div className="admin-list">
                  {currentItems.map((item, idx) => {
                    const preview = config.preview(item)
                    const isEditing = editingId === item.id
                    const itemId = item.id != null ? Number(item.id) : undefined
                    const itemKey = item.id != null ? String(item.id) : `item-${idx}`
                    return (
                      <div className={`list-item ${isEditing ? 'editing' : ''}`} key={itemKey}>
                        <div className="item-preview">
                          {preview.image ? (
                            <img className="item-image" src={preview.image} alt={preview.title} />
                          ) : (
                            <div className="item-image placeholder">
                              {config.icon}
                            </div>
                          )}
                          <div className="item-info">
                            <h4>{preview.title}</h4>
                            {preview.subtitle && <p>{preview.subtitle}</p>}
                          </div>
                          {isEditing && <span className="editing-indicator">Editando</span>}
                        </div>
                        <div className="item-actions">
                          {config.fields.length > 0 ? (
                            <button
                              className={`btn-secondary ${isEditing ? 'active' : ''}`}
                              type="button"
                              onClick={() => startEdit(item)}
                            >
                              ✏️ Editar
                            </button>
                          ) : null}
                          {itemId !== undefined ? (
                            <button
                              className="btn-danger"
                              type="button"
                              onClick={() => onDelete(itemId)}
                              title="Eliminar este registro"
                            >
                              🗑️ Eliminar
                            </button>
                          ) : null}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </>
            )}
          </article>
        </section>
      </section>
    </article>
  )
}
