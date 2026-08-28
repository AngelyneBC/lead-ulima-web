import { WaitlistForm } from '@/postular/_components/WaitlistForm'
import { ExploreBlock, LeadValueBlock } from '@/postular/_components/PostularContent'
import type { PostulacionConfig } from '@/lib/postulacion'

export function PostularComingSoon({ config }: { config: PostulacionConfig }) {
  return <main className="postular-page"><section className="postular-hero"><p className="postular-eyebrow">Postula a LEAD At ULima</p><h1>La próxima convocatoria se abre pronto</h1><p className="postular-lead">Sé el primero en enterarte</p><p className="postular-message">{config.next_open_message}</p><WaitlistForm enabled={config.waitlist_enabled} /></section><LeadValueBlock /><ExploreBlock /></main>
}
