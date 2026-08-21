'use client'

import { useRef, useCallback, useEffect } from 'react'

interface MascotaTiltProps {
  src: string
  alt?: string
  className?: string
  /** Grados máximos de rotación en X e Y. Default: 22 */
  max?: number
  /** Escala al interactuar. Default: 1.06 */
  scale?: number
  /** Perspectiva 3D en px. Default: 1000 */
  perspective?: number
  /** Desplazamiento máximo en px (translate). Default: 20 */
  translateAmount?: number
  wrapperStyle?: React.CSSProperties
}

/**
 * MascotaTilt — micro-interacción 3D para la mascota del Hero.
 *
 * Sigue las coordenadas del puntero a nivel de viewport y aplica
 * rotación rotateX/rotateY + escala al contenedor, simulando un efecto
 * de «inclinación 3D» tipo Vanilla-Tilt sin dependencias externas.
 *
 * La sombra proyectada se mueve en dirección contraria a la inclinación
 * para reforzar la ilusión de volumen / profundidad.
 */
export function MascotaTilt({
  src,
  alt = 'Mascota LEAD',
  className = '',
  max = 22,
  scale = 1.06,
  perspective = 1000,
  translateAmount = 20,
  wrapperStyle,
}: MascotaTiltProps) {
  const wrapperRef = useRef<HTMLDivElement>(null)
  const imgRef = useRef<HTMLImageElement>(null)
  const rafRef = useRef<number | null>(null)

  // Valores objetivo y actuales para interpolación fluida (lerp)
  const current = useRef({ rx: 0, ry: 0, tx: 0, ty: 0 })
  const target = useRef({ rx: 0, ry: 0, tx: 0, ty: 0 })

  const applyTransforms = useCallback((rx: number, ry: number, tx: number, ty: number) => {
    const wrapper = wrapperRef.current
    const img = imgRef.current
    if (!wrapper || !img) return

    // Aplica Rotación + Traslación (se mueve hacia donde mira)
    wrapper.style.transform = `perspective(${perspective}px) rotateX(${rx}deg) rotateY(${ry}deg) translate3d(${tx}px, ${ty}px, 0px) scale(${scale})`

    // Dinámica de sombras en dirección opuesta
    const shadowX = -ry * 1.8
    const shadowY = rx * 1.8
    const shadowBlur = 35 + Math.abs(rx + ry) * 1.2

    img.style.filter = [
      `drop-shadow(${shadowX}px ${shadowY + shadowBlur * 0.3}px ${shadowBlur}px rgba(0,0,0,0.65))`,
      `drop-shadow(${shadowX * 0.5}px ${shadowY * 0.5}px 30px rgba(233, 30, 99, 0.35))`,
    ].join(' ')
  }, [perspective, scale])

  const animLoop = useCallback(() => {
    const lerp = 0.08 // Suavizado de movimiento (menor = más fluido)

    current.current.rx += (target.current.rx - current.current.rx) * lerp
    current.current.ry += (target.current.ry - current.current.ry) * lerp
    current.current.tx += (target.current.tx - current.current.tx) * lerp
    current.current.ty += (target.current.ty - current.current.ty) * lerp

    applyTransforms(
      current.current.rx,
      current.current.ry,
      current.current.tx,
      current.current.ty
    )
    rafRef.current = requestAnimationFrame(animLoop)
  }, [applyTransforms])

  useEffect(() => {
    // Escucha el mouse en TODA LA PANTALLA (window)
    const handleGlobalPointerMove = (e: MouseEvent) => {
      // Normaliza coordenadas (-1 a +1) basadas en el centro de la pantalla
      const nx = (e.clientX / window.innerWidth - 0.5) * 2
      const ny = (e.clientY / window.innerHeight - 0.5) * 2

      target.current.rx = -ny * max           // Inclinación vertical
      target.current.ry = nx * max            // Inclinación horizontal
      target.current.tx = nx * translateAmount // Traslación horizontal
      target.current.ty = ny * translateAmount // Traslación vertical
    }

    window.addEventListener('mousemove', handleGlobalPointerMove)
    rafRef.current = requestAnimationFrame(animLoop)

    return () => {
      window.removeEventListener('mousemove', handleGlobalPointerMove)
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
    }
  }, [max, translateAmount, animLoop])

  return (
    <div
      ref={wrapperRef}
      className={`mascota-tilt-wrapper ${className}`}
      style={{
        transformStyle: 'preserve-3d',
        willChange: 'transform',
        cursor: 'pointer',
        ...wrapperStyle,
      }}
      aria-hidden="true"
    >
      <img
        ref={imgRef}
        src={src}
        alt={alt}
        className="mascota-tilt-img"
        draggable={false}
      />
    </div>
  )
}
