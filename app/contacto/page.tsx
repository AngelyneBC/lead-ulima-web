"use client"

import { FormEvent, useEffect, useMemo, useState } from 'react'
import { PageIntro } from '@/components/PageIntro'
import { HomeFooter } from '@/components/home/HomeFooter'
import {
  FaArrowRight,
  FaEnvelope,
  FaInstagram,
  FaLinkedinIn,
  FaLocationDot,
  FaPhone,
  FaLink,
  FaTiktok,
} from 'react-icons/fa6'

const fallbackFaqs = [
  {
    q: '¿Cómo puedo unirme a LEAD?',
    a: 'Puedes postular a través del formulario de postulación en nuestra página principal durante nuestro proceso de convocatoria.',
  },
  {
    q: '¿Cuándo son las convocatorias?',
    a: 'Realizamos convocatorias dos veces al año: al inicio de cada semestre académico.',
  }
]

type ContactInfoItem = {
  id: number
  type: string
  value: string
}

type FaqItem = {
  id: number
  question: string
  answer: string
}

const socialItems = [
  {
    name: 'Linktree',
    handle: 'Todos nuestros enlaces',
    icon: <FaLink aria-hidden="true" />,
    iconClassName: 'contact-icon--linktree',
    url: 'https://linktr.ee/lead.at.ulima',
  },
  {
    name: 'Instagram',
    handle: '@lead.at.ulima',
    icon: <FaInstagram aria-hidden="true" />,
    iconClassName: 'contact-icon--instagram',
    url: 'https://www.instagram.com/lead.at.ulima/',
  },
  {
    name: 'LinkedIn',
    handle: 'Lead At ULima',
    icon: <FaLinkedinIn aria-hidden="true" />,
    iconClassName: 'contact-icon--linkedin',
    url: 'https://www.linkedin.com/company/lead-at-ulimaa/posts/?feedView=all',
  },
  {
    name: 'TikTok',
    handle: '@lead.at.ulima',
    icon: <FaTiktok aria-hidden="true" />,
    iconClassName: 'contact-icon--tiktok',
    url: 'https://www.tiktok.com/@lead.at.ulima',
  },
]

type SocialLinkItem = {
  id: number
  platform: string
  url: string
  handle?: string | null
  icon?: string | null
}

export default function Page() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [subject, setSubject] = useState('')
  const [message, setMessage] = useState('')
  const [isSending, setIsSending] = useState(false)
  const [sendStatus, setSendStatus] = useState<string>('')
  const [socialLinks, setSocialLinks] = useState<SocialLinkItem[]>([])
  const [contactInfo, setContactInfo] = useState<ContactInfoItem[]>([])
  const [faqs, setFaqs] = useState<FaqItem[]>([])

  useEffect(() => {
    let active = true

    Promise.all([
      fetch('/api/public/social-links').then((res) => (res.ok ? res.json() : [])),
      fetch('/api/public/contact-info').then((res) => (res.ok ? res.json() : [])),
      fetch('/api/public/faqs').then((res) => (res.ok ? res.json() : [])),
    ])
      .then(([socialData, contactData, faqData]) => {
        if (!active) return
        if (Array.isArray(socialData)) setSocialLinks(socialData)
        if (Array.isArray(contactData)) setContactInfo(contactData)
        if (Array.isArray(faqData)) setFaqs(faqData)
      })
      .catch(() => {
        if (!active) return
        setSocialLinks([])
        setContactInfo([])
        setFaqs([])
      })

    return () => {
      active = false
    }
  }, [])

  const socialByPlatform = useMemo(() => {
    const map: Record<string, SocialLinkItem> = {}
    for (const item of socialLinks) {
      map[item.platform.toLowerCase()] = item
    }
    return map
  }, [socialLinks])

  const socialItemsToRender = socialItems.map((item) => {
    const backendItem = socialByPlatform[item.name.toLowerCase()]
    return {
      ...item,
      handle: backendItem?.handle || item.handle,
      url: item.url,
    }
  })

  const contactItemsToRender =
    contactInfo.length > 0
      ? contactInfo.map((item) => {
        if (item.type.toLowerCase() === 'email') {
          return {
            title: 'Email',
            value: item.value,
            icon: <FaEnvelope aria-hidden="true" />,
            iconClassName: 'contact-icon--email',
          }
        }
        if (item.type.toLowerCase() === 'telefono') {
          return {
            title: 'Teléfono',
            value: item.value,
            icon: <FaPhone aria-hidden="true" />,
            iconClassName: 'contact-icon--phone',
          }
        }
        return {
          title: 'Ubicación',
          value: item.value,
          icon: <FaLocationDot aria-hidden="true" />,
          iconClassName: 'contact-icon--location',
        }
      })
      : [
        {
          title: 'Email',
          value: 'lead.at.ulima@gmail.com',
          icon: <FaEnvelope aria-hidden="true" />,
          iconClassName: 'contact-icon--email',
        },
        {
          title: 'Ubicación',
          value: 'Universidad de Lima, Surco, Lima',
          icon: <FaLocationDot aria-hidden="true" />,
          iconClassName: 'contact-icon--location',
        },
      ]

  const faqsToRender =
    faqs.length > 0
      ? faqs.map((faq) => ({ q: faq.question, a: faq.answer }))
      : fallbackFaqs

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSendStatus('')
    setIsSending(true)

    try {
      const response = await fetch('/api/public/contact-messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, subject, message }),
      })

      if (!response.ok) {
        throw new Error('No se pudo enviar el mensaje')
      }

      setName('')
      setEmail('')
      setSubject('')
      setMessage('')
      setSendStatus('¡Mensaje enviado con éxito! Nos pondremos en contacto.')
    } catch {
      setSendStatus('No se pudo enviar el mensaje. Intenta nuevamente.')
    } finally {
      setIsSending(false)
    }
  }

  return (
    <article className="lead-page" data-node-id="12:1957">
      <PageIntro
        title="Contáctanos"
        description="Estamos aquí para responder tus preguntas y escuchar tus ideas. Escríbenos y te contactamos pronto."
      />

      <section className="contact-layout section-gap">
        <article className="contact-form-card">
          <h2>Envíanos un Mensaje</h2>
          <p className="contact-form-intro">Cuéntanos qué tienes en mente. Somos estudiantes como tú y respondemos rápido.</p>
          <form onSubmit={handleSubmit}>
            <label>
              Nombre Completo
              <input type="text" placeholder="Tu nombre" value={name} onChange={(e) => setName(e.target.value)} required />
            </label>
            <label>
              Email
              <input type="email" placeholder="tu@email.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </label>
            <label>
              Asunto
              <input
                type="text"
                placeholder="¿En qué podemos ayudarte?"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                required
              />
            </label>
            <label>
              Mensaje
              <textarea
                placeholder="Escribe tu mensaje aquí..."
                rows={6}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                required
              />
            </label>
            <div className="contact-form-notice">
              <FaEnvelope aria-hidden="true" />
              <span>Tu mensaje será enviado a <strong>lead.at.ulima@gmail.com</strong></span>
            </div>

            <button type="submit" className="primary-btn full contact-submit-btn" disabled={isSending}>
              <span>{isSending ? 'Enviando...' : 'Enviar Mensaje'}</span>
              <FaArrowRight aria-hidden="true" />
            </button>
            {sendStatus ? (
              <div className={`contact-status-box ${sendStatus.includes('éxito') || sendStatus.includes('correctamente') ? 'is-success' : 'is-error'}`}>
                {sendStatus}
              </div>
            ) : null}

            {/* MASCOTA CONTACTO - CARTA DE INVITACIÓN (PET 2) UBICADA DEBAJO DEL BOTÓN */}
            <div className="contact-pet-footer-badge" aria-hidden="true">
              <div className="contact-pet-pop-wrapper">
                <img
                  src="/assets/pet/pet2.png"
                  alt="Mascota LEAD con carta de invitación"
                  className="contact-pet-img"
                />
                <div className="contact-pet-speech-bubble">
                  <span>¡Escríbenos, te leemos! ✉️</span>
                </div>
              </div>
            </div>
          </form>
        </article>

        <aside className="contact-feature-panel">
          <p className="contact-feature-kicker">Lead At ULima</p>
          <h2>Hablemos</h2>
          <p className="contact-feature-intro">Las buenas ideas empiezan con una conversación.</p>

          <p className="contact-response-time">Normalmente respondemos en menos de 24 horas.</p>
          <blockquote className="contact-team-quote">“Toda gran idea empieza con alguien que se anima a escribir.”</blockquote>

          <ul className="contact-info-list">
            {contactItemsToRender.map((item) => (
              <li key={item.title} className="contact-info-item">
                <span className={`contact-icon ${item.iconClassName}`}>{item.icon}</span>
                <div>
                  <span>{item.value}</span>
                </div>
              </li>
            ))}
          </ul>

          <div className="contact-feature-socials">
            <p>Síguenos</p>
            {socialItemsToRender.map((item) => (
              <a key={item.name} href={item.url} className="contact-social-link" target="_blank" rel="noreferrer">
                <span className={`contact-icon ${item.iconClassName}`}>{item.icon}</span>
                <span className="contact-social-text">
                  <strong>{item.name}</strong>
                  <small>{item.handle}</small>
                </span>
              </a>
            ))}
          </div>

          <a className="contact-feature-cta" href="/#unete">Únete al movimiento <FaArrowRight aria-hidden="true" /></a>
        </aside>
      </section>

      {faqsToRender.length > 0 && (
        <section className="contact-faq-section">
          <h2>Preguntas Frecuentes</h2>
          {faqsToRender.map((faq) => (
            <div key={faq.q} className="faq-item">
              <h4>{faq.q}</h4>
              <p>{faq.a}</p>
            </div>
          ))}
        </section>
      )}

      <HomeFooter />
    </article>
  )
}
