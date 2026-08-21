'use client'

import React, { useEffect, useState, useRef } from 'react'

interface HeroLeadTitleProps {
  text?: string
}

export function HeroLeadTitle({ text = 'LEAD' }: HeroLeadTitleProps) {
  const containerRef = useRef<HTMLHeadingElement>(null)
  const [offset, setOffset] = useState({ rotateX: 0, rotateY: 0, translateX: 0, translateY: 0 })

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const windowWidth = window.innerWidth
      const windowHeight = window.innerHeight

      // Normalized coordinates from -1 to 1 based on center of screen
      const normX = (e.clientX / windowWidth) * 2 - 1
      const normY = (e.clientY / windowHeight) * 2 - 1

      // Subtle 3D tilt and translation
      setOffset({
        rotateX: -normY * 9, // Tilt slightly up/down
        rotateY: normX * 12, // Tilt slightly left/right
        translateX: normX * 8, // Subtle parallax shift
        translateY: normY * 6,
      })
    }

    const handleMouseLeave = () => {
      setOffset({ rotateX: 0, rotateY: 0, translateX: 0, translateY: 0 })
    }

    window.addEventListener('mousemove', handleMouseMove, { passive: true })
    document.addEventListener('mouseleave', handleMouseLeave)

    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mouseleave', handleMouseLeave)
    }
  }, [])

  const letters = Array.from(text)

  return (
    <h1
      ref={containerRef}
      className="hero-lead-title hero-lead-title-interactive"
      style={{
        transform: `perspective(1000px) rotateX(${offset.rotateX}deg) rotateY(${offset.rotateY}deg) translate3d(${offset.translateX}px, ${offset.translateY}px, 0)`,
      }}
      aria-label={text}
    >
      {letters.map((char, index) => (
        <span
          key={index}
          className="hero-letter"
          style={{
            animationDelay: `${index * 90 + 120}ms`,
          }}
          aria-hidden="true"
        >
          {char}
        </span>
      ))}
    </h1>
  )
}
