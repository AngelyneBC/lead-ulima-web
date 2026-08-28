import { getPoolConnection } from '@/lib/db'

export type PostulacionStatus = 'open' | 'closed' | 'coming_soon'

export type PostulacionConfig = {
  status: PostulacionStatus
  open_at: string | null
  close_at: string | null
  next_open_message: string
  form_url: string | null
  waitlist_enabled: boolean
}

const defaultConfig: PostulacionConfig = {
  status: 'coming_soon',
  open_at: null,
  close_at: null,
  next_open_message: 'Déjanos tus datos y te avisaremos apenas abramos la próxima convocatoria.',
  form_url: null,
  waitlist_enabled: true,
}

function parseDate(value: string | null): Date | null {
  if (!value) return null
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? null : date
}

function normalizeConfig(value: unknown): PostulacionConfig {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return defaultConfig
  const record = value as Record<string, unknown>
  const status = record.status === 'open' || record.status === 'closed' || record.status === 'coming_soon' ? record.status : defaultConfig.status
  return {
    status,
    open_at: typeof record.open_at === 'string' ? record.open_at : null,
    close_at: typeof record.close_at === 'string' ? record.close_at : null,
    next_open_message: typeof record.next_open_message === 'string' && record.next_open_message.trim() ? record.next_open_message : defaultConfig.next_open_message,
    form_url: typeof record.form_url === 'string' && record.form_url.trim() ? record.form_url : null,
    waitlist_enabled: typeof record.waitlist_enabled === 'boolean' ? record.waitlist_enabled : true,
  }
}

export async function getPostulacionConfig(): Promise<PostulacionConfig> {
  const client = await getPoolConnection()
  try {
    const result = await client.query<{ value: unknown }>("SELECT value FROM site_config WHERE key = 'postulacion' LIMIT 1")
    const config = normalizeConfig(result.rows[0]?.value)
    const now = new Date()
    const opensAt = parseDate(config.open_at)
    const closesAt = parseDate(config.close_at)

    if (opensAt && closesAt && opensAt <= closesAt) {
      if (now >= opensAt && now <= closesAt) return { ...config, status: 'open' }
      if (now < opensAt) return { ...config, status: 'coming_soon' }
      return { ...config, status: 'closed' }
    }
    if (opensAt && now < opensAt) return { ...config, status: 'coming_soon' }
    if (closesAt && now > closesAt) return { ...config, status: 'closed' }
    return config
  } catch (error) {
    console.error('No se pudo cargar la configuración de postulación:', error)
    return defaultConfig
  } finally {
    client.release()
  }
}
