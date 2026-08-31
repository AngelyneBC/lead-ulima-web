import { getPoolConnection } from './db'

// ─── TIPOS ───────────────────────────────────────────────
export type ExperienciaInput = {
  slug?: string
  titulo?: string
  tipo?: string
  fecha?: string
  resumen?: string
  contenido?: string
  imagen_principal?: string | null
  video_url?: string | null
  publicado?: boolean
  orden?: number
}

export type ComentarioInput = {
  experiencia_id: number
  nombre: string
  contenido: string
}

// ─── EXPERIENCIAS ────────────────────────────────────────

/** Obtener todas las experiencias publicadas (público) */
export async function getExperiencias() {
  const client = await getPoolConnection()
  try {
    const result = await client.query(`
      SELECT *
      FROM experiencias
      WHERE publicado = true
      ORDER BY fecha DESC, created_at DESC
    `)
    return result.rows
  } catch {
    return []
  } finally {
    client.release()
  }
}

/** Obtener TODAS las experiencias (admin, incluye no publicadas) */
export async function getAllExperienciasAdmin() {
  const client = await getPoolConnection()
  try {
    const result = await client.query(`
      SELECT *
      FROM experiencias
      ORDER BY fecha DESC, created_at DESC
    `)
    return result.rows
  } finally {
    client.release()
  }
}

/** Obtener una experiencia por slug (solo publicadas) */
export async function getExperienciaBySlug(slug: string) {
  const client = await getPoolConnection()
  try {
    const result = await client.query(
      `
      SELECT *
      FROM experiencias
      WHERE slug = $1 AND publicado = true
      LIMIT 1
      `,
      [slug]
    )
    return result.rows[0] ?? null
  } catch {
    return null
  } finally {
    client.release()
  }
}

/** Crear una nueva experiencia */
export async function createExperiencia(data: ExperienciaInput) {
  const client = await getPoolConnection()
  try {
    const result = await client.query(
      `INSERT INTO experiencias (slug, titulo, tipo, fecha, resumen, contenido, imagen_principal, video_url, publicado, orden, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, NOW(), NOW())
       RETURNING *`,
      [
        data.slug,
        data.titulo,
        data.tipo,
        data.fecha,
        data.resumen,
        data.contenido,
        data.imagen_principal || null,
        data.video_url || null,
        data.publicado ?? false,
        data.orden ?? 0,
      ]
    )
    return result.rows[0]
  } finally {
    client.release()
  }
}

/** Actualizar una experiencia existente */
export async function updateExperiencia(id: number, data: Partial<ExperienciaInput>) {
  const client = await getPoolConnection()
  try {
    const fields = Object.keys(data).map((key, i) => `"${key}"=$${i + 1}`)
    const values = Object.values(data) as Array<string | number | boolean | null | undefined>

    const result = await client.query(
      `UPDATE experiencias SET ${fields.join(', ')}, updated_at=NOW() WHERE id=$${fields.length + 1} RETURNING *`,
      [...values, id]
    )
    return result.rows[0]
  } finally {
    client.release()
  }
}

/** Eliminar una experiencia */
export async function deleteExperiencia(id: number) {
  const client = await getPoolConnection()
  try {
    await client.query('DELETE FROM experiencias WHERE id=$1', [id])
    return true
  } finally {
    client.release()
  }
}

// ─── COMENTARIOS ─────────────────────────────────────────

/** Obtener comentarios aprobados de una experiencia (público) */
export async function getComentariosAprobados(experienciaId: number) {
  const client = await getPoolConnection()
  try {
    const result = await client.query(
      `SELECT id, nombre, contenido, created_at
       FROM comentarios
       WHERE experiencia_id = $1 AND aprobado = true
       ORDER BY created_at DESC`,
      [experienciaId]
    )
    return result.rows
  } catch {
    return []
  } finally {
    client.release()
  }
}

/** Obtener TODOS los comentarios (admin) con info de la experiencia */
export async function getAllComentariosAdmin() {
  const client = await getPoolConnection()
  try {
    const result = await client.query(
      `SELECT c.*, e.titulo AS experiencia_titulo, e.slug AS experiencia_slug
       FROM comentarios c
       LEFT JOIN experiencias e ON c.experiencia_id = e.id
       ORDER BY c.created_at DESC`
    )
    return result.rows
  } finally {
    client.release()
  }
}

/** Crear un nuevo comentario (público, aprobado=false) */
export async function createComentario(data: ComentarioInput) {
  const client = await getPoolConnection()
  try {
    const result = await client.query(
      `INSERT INTO comentarios (experiencia_id, nombre, contenido, aprobado, created_at)
       VALUES ($1, $2, $3, false, NOW())
       RETURNING *`,
      [data.experiencia_id, data.nombre, data.contenido]
    )
    return result.rows[0]
  } finally {
    client.release()
  }
}

/** Aprobar o desaprobar un comentario (admin) */
export async function toggleComentarioAprobado(id: number, aprobado: boolean) {
  const client = await getPoolConnection()
  try {
    const result = await client.query(
      `UPDATE comentarios SET aprobado = $1 WHERE id = $2 RETURNING *`,
      [aprobado, id]
    )
    return result.rows[0]
  } finally {
    client.release()
  }
}

/** Eliminar un comentario (admin) */
export async function deleteComentario(id: number) {
  const client = await getPoolConnection()
  try {
    await client.query('DELETE FROM comentarios WHERE id=$1', [id])
    return true
  } finally {
    client.release()
  }
}