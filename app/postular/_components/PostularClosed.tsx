import { WaitlistForm } from '@/postular/_components/WaitlistForm'
import { ExploreBlock, LeadValueBlock } from '@/postular/_components/PostularContent'
import type { PostulacionConfig } from '@/lib/postulacion'

export function PostularClosed({ config }: { config: PostulacionConfig }) {
  return <main className="postular-page">
    <section className="postular-hero postular-hero--closed">
      <p className="postular-status-badge"><span aria-hidden="true" /> Convocatoria cerrada</p>
      <p className="postular-eyebrow">Postula a LEAD At ULima</p>
      <h1>Convocatoria cerrada</h1>
      <p className="postular-lead">Tu próxima oportunidad empieza aquí.</p>
      <p className="postular-urgency">Más personas ya están en la lista de espera de la última convocatoria.</p>
      <p className="postular-message">{config.next_open_message}</p>
      <div className="postular-form-shell">
        <WaitlistForm enabled={config.waitlist_enabled} />
        <p className="postular-form-note">Te avisamos apenas se abra la próxima convocatoria. Sin spam.</p>
        <img className="postular-fox" src="/assets/pet/pet4.png" alt="Mascota de LEAD esperando la próxima convocatoria" />
      </div>
      </section>
      <LeadValueBlock />
        <ExploreBlock />
    </main>
}
