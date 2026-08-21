"use client"

import { useEffect, useMemo, useState } from 'react'
import { FaGlobe, FaInstagram, FaLink, FaLinkedinIn, FaTiktok } from 'react-icons/fa6'

type SocialLinkItem = {
  id: number
  platform: string
  url: string
  handle?: string | null
}

export function HomeFooter() {
  const [socialLinks, setSocialLinks] = useState<SocialLinkItem[]>([])

  useEffect(() => {
    let active = true

    fetch('/api/public/social-links')
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (active && Array.isArray(data)) {
          setSocialLinks(data)
        }
      })
      .catch(() => {
        if (active) setSocialLinks([])
      })

    return () => {
      active = false
    }
  }, [])

  const socialIconMap = useMemo(
    () => ({
      instagram: <FaInstagram aria-hidden="true" />,
      linkedin: <FaLinkedinIn aria-hidden="true" />,
      tiktok: <FaTiktok aria-hidden="true" />,
      linktree: <FaLink aria-hidden="true" />,
    }),
    []
  )

  const fallbackLinks: SocialLinkItem[] = [
    { id: 1, platform: 'Linktree', url: 'https://linktr.ee/lead.at.ulima', handle: 'Todos nuestros enlaces' },
    { id: 2, platform: 'Instagram', url: 'https://www.instagram.com/lead.at.ulima/', handle: '@lead.at.ulima' },
    { id: 3, platform: 'LinkedIn', url: 'https://www.linkedin.com/company/lead-at-ulimaa/posts/?feedView=all', handle: 'LEAD at Ulima' },
    { id: 4, platform: 'TikTok', url: 'https://www.tiktok.com/@lead.at.ulima', handle: '@lead.at.ulima' },
  ]

  const linksToRender = socialLinks.length > 0
    ? socialLinks.filter((item) => ['linktree', 'instagram', 'linkedin', 'tiktok'].includes(item.platform.toLowerCase()))
    : fallbackLinks

  return (
    <footer className="home-footer section-gap">
      <div className="social-links">
        <h3>Siguenos en redes</h3>
        {linksToRender.map((item) => {
          const iconKey = item.platform.toLowerCase()
          const icon = socialIconMap[iconKey as keyof typeof socialIconMap] ?? <FaGlobe aria-hidden="true" />

          return (
            <a key={item.id} href={item.url || '#'} className="social-link" target="_blank" rel="noreferrer">
              <span className="social-icon">{icon}</span>
              <span>{item.platform}</span>
            </a>
          )
        })}
      </div>

      <article className="cta-box">
        <h3>¿Listo para liderar?</h3>
        <p>
          Unete a la proxima generacion de lideres que estan transformando el Peru
          desde la Universidad de Lima.
        </p>
        <button type="button" className="light-btn">
          Postular al capitulo
        </button>
      </article>

      <div className="footer-bottom">
        <p>© 2026 Lead @ Ulima. Todos los derechos reservados.</p>
        <p>Organización estudiantil de la Universidad de Lima</p>
      </div>
    </footer>
  )
}