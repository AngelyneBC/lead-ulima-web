import { FaArrowRight, FaCalendarDays } from 'react-icons/fa6'
import { ExploreBlock, LeadValueBlock } from '@/postular/_components/PostularContent'
import type { PostulacionConfig } from '@/lib/postulacion'

function dateLabel(value: string | null) {
  if (!value) return null

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return null

  return new Intl.DateTimeFormat('es-PE', {
    day: '2-digit',
    month: 'short',
  }).format(date).replace('.', '') 
}

export function PostularOpen({ config }: { config: PostulacionConfig }) {
  const opensAt = dateLabel(config.open_at)
  const closesAt = dateLabel(config.close_at)
  return <main className="postular-page"><section className="postular-hero"><p className="postular-eyebrow">Postula a LEAD At ULima</p><h1>Convocatoria abierta</h1><p className="postular-lead">Este puede ser el inicio de tu próxima gran experiencia.</p>{(opensAt || closesAt) && <p className="postular-dates"><FaCalendarDays aria-hidden="true" /> {opensAt && <>Abre: {opensAt}</>}{opensAt && closesAt && ' · '}{closesAt && <>Cierra: {closesAt}</>}</p>}{config.form_url ? <a className="postular-button postular-button--link" href={config.form_url} target="_blank" rel="noreferrer">Postular ahora <FaArrowRight aria-hidden="true" /></a> : <p className="postular-form-disabled">El formulario de postulación estará disponible en breve.</p>}</section><LeadValueBlock /><section className="postular-section postular-testimonials"><p className="postular-eyebrow">Voces de la comunidad</p><h2>Crecer se vive mejor acompañado.</h2><div><blockquote>“LEAD me retó a creer más en mis ideas y a convertirlas en acción.”<cite>— Integrante LEAD</cite></blockquote><blockquote>“Encontré personas que me inspiran a impulsar cambios reales.”<cite>— Integrante LEAD</cite></blockquote></div></section><ExploreBlock /></main>
}
