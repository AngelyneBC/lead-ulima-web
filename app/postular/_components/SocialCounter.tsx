'use client'

import { useEffect, useRef, useState } from 'react'

export function SocialCounter() {
  const ref = useRef<HTMLParagraphElement>(null)
  const [count, setCount] = useState(0)

  useEffect(() => {
    const element = ref.current
    if (!element) return
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      const start = performance.now()
      const frame = (now: number) => {
        const progress = Math.min((now - start) / 900, 1)
        setCount(Math.round(60 * (1 - (1 - progress) ** 3)))
        if (progress < 1) requestAnimationFrame(frame)
      }
      requestAnimationFrame(frame)
      observer.disconnect()
    }, { threshold: 0.5 })
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  return <p ref={ref} className="postular-social-proof">+{count} estudiantes ya forman parte de LEAD At ULima</p>
}
