'use client'

import React, { useEffect, useState } from 'react'

export function CustomCursor() {
  const [position, setPosition] = useState({ x: -100, y: -100 })
  const [trailPosition, setTrailPosition] = useState({ x: -100, y: -100 })
  const [isHovered, setIsHovered] = useState(false)
  const [isContactFeaturePanel, setIsContactFeaturePanel] = useState(false)
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    // Only activate for non-touch devices
    const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0
    if (isTouchDevice) return

    let animationFrameId: number
    let currentX = -100
    let currentY = -100
    let targetX = -100
    let targetY = -100

    const handleMouseMove = (e: MouseEvent) => {
      targetX = e.clientX
      targetY = e.clientY
      setPosition({ x: targetX, y: targetY })
      if (!isVisible) setIsVisible(true)

      // Check if hovering over interactive elements
      const target = e.target as HTMLElement | null
      if (target) {
        const interactive = target.closest('a, button, input, textarea, select, [role="button"], .chip, .media-card, .action-main, .action-side, .alianza-card')
        setIsHovered(!!interactive)
        setIsContactFeaturePanel(!!target.closest('.contact-feature-panel'))
      }
    }

    const handleMouseLeave = () => {
      setIsVisible(false)
    }

    const handleMouseEnter = () => {
      setIsVisible(true)
    }

    // Smooth lerp follow for outer ring
    const animateTrail = () => {
      currentX += (targetX - currentX) * 0.18
      currentY += (targetY - currentY) * 0.18
      setTrailPosition({ x: currentX, y: currentY })
      animationFrameId = requestAnimationFrame(animateTrail)
    }

    window.addEventListener('mousemove', handleMouseMove, { passive: true })
    document.addEventListener('mouseleave', handleMouseLeave)
    document.addEventListener('mouseenter', handleMouseEnter)
    animationFrameId = requestAnimationFrame(animateTrail)

    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mouseleave', handleMouseLeave)
      document.removeEventListener('mouseenter', handleMouseEnter)
      cancelAnimationFrame(animationFrameId)
    }
  }, [isVisible])

  if (!isVisible) return null

  return (
    <>
      {/* Outer blurred crystallization ring */}
      <div
        className={`custom-cursor-ring ${isHovered ? 'is-hovered' : ''} ${isContactFeaturePanel ? 'is-contact-feature-panel' : ''}`}
        style={{
          transform: `translate3d(${trailPosition.x}px, ${trailPosition.y}px, 0) translate(-50%, -50%)`,
        }}
      />
      {/* Inner neon magenta dot */}
      <div
        className={`custom-cursor-dot ${isHovered ? 'is-hovered' : ''} ${isContactFeaturePanel ? 'is-contact-feature-panel' : ''}`}
        style={{
          transform: `translate3d(${position.x}px, ${position.y}px, 0) translate(-50%, -50%)`,
        }}
      />
    </>
  )
}
