'use client'

import { useEffect } from 'react'

const motionSelectors = [
  '.section-intro',
  '.mission-flow-section',
  '.pillars-preview',
  '.action-section-fullbleed',
  '.alianzas-section',
  '.home-footer .cta-box',
  '.pillar-row',
  '.pillar-stack-mobile',
  '.contact-layout',
  '.events-grid',
  '.team-group-grid',
  '.postular-value',
  '.postular-explore',
]

export function ScrollMotion() {
  useEffect(() => {
    const selector = motionSelectors.join(',')
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (reduceMotion) return

    document.body.classList.add('motion-ready')
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in-view')
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.12, rootMargin: '0px 0px -50px 0px' },
    )

    const observed = new WeakSet<HTMLElement>()
    const observeTarget = (target: HTMLElement) => {
      if (!observed.has(target)) {
        observed.add(target)
        observer.observe(target)
      }
    }

    document.querySelectorAll<HTMLElement>(selector).forEach(observeTarget)
    const mutationObserver = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        mutation.addedNodes.forEach((node) => {
          if (!(node instanceof HTMLElement)) return
          if (node.matches(selector)) observeTarget(node)
          node.querySelectorAll<HTMLElement>(selector).forEach(observeTarget)
        })
      })
    })
    mutationObserver.observe(document.body, { childList: true, subtree: true })

    const updateHeroParallax = () => {
      document.documentElement.style.setProperty('--hero-parallax', `${Math.min(window.scrollY * 0.055, 34)}px`)
      const pillarStack = document.querySelector<HTMLElement>('.pillar-stack')
      if (pillarStack) {
        const rect = pillarStack.getBoundingClientRect()
        const travel = Math.max(rect.height - window.innerHeight * 0.55, 1)
        const progress = Math.max(0, Math.min(1, -rect.top / travel))
        document.documentElement.style.setProperty('--pillar-scroll-progress', `${progress * 100}%`)
      }
    }
    updateHeroParallax()
    window.addEventListener('scroll', updateHeroParallax, { passive: true })

    return () => {
      observer.disconnect()
      mutationObserver.disconnect()
      window.removeEventListener('scroll', updateHeroParallax)
      document.body.classList.remove('motion-ready')
    }
  }, [])

  return null
}
