'use client'

import { FormEvent, useState, useTransition } from 'react'
import { FaArrowRight, FaCheck } from 'react-icons/fa6'
import { joinWaitlist } from '@/postular/actions'

export function WaitlistForm({ enabled = true }: { enabled?: boolean }) {
  const [isPending, startTransition] = useTransition()
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    setMessage(null)
    startTransition(async () => {
      const result = await joinWaitlist(new FormData(form))
      if (result.success) { form.reset(); setMessage({ type: 'success', text: '¡Listo! Ya estás en la lista. Te escribiremos primero cuando se abra.' }) }
      else setMessage({ type: 'error', text: result.error })
    })
  }
  if (!enabled) return <p className="postular-form-disabled">Las inscripciones para la lista de espera estarán disponibles pronto.</p>
  return <form className="waitlist-form" onSubmit={handleSubmit} noValidate>
    <label className="waitlist-field">
      <span className="waitlist-label-text" aria-hidden="true">Correo electrónico</span>
      <input name="email" type="email" placeholder="tu@email.com" autoComplete="email" required disabled={isPending} />
    </label>
    <label className="waitlist-field">
      <span className="waitlist-label-text" aria-hidden="true">Carrera <span className="waitlist-label-optional">(opcional)</span></span>
      <input name="carrera" type="text" placeholder="Tu carrera (opcional)" disabled={isPending} />
    </label>
    <button type="submit" className="postular-button" disabled={isPending}>{isPending ? 'Registrando...' : 'Quiero enterarme'} <FaArrowRight aria-hidden="true" /></button>
    {message && <div className={`waitlist-message is-${message.type}`} role="status">{message.type === 'success' && <><img src="/assets/pet/pet5.png" alt="Mascota LEAD celebrando tu registro" /><p><FaCheck aria-hidden="true" /> {message.text}</p></>}{message.type === 'error' && <p>{message.text}</p>}</div>}
  </form>

}
