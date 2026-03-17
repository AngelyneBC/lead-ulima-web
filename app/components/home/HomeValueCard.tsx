import type { ReactNode } from 'react'

type HomeValueCardProps = {
  title: string
  description: string
  footer: string
  tone: string
  icon: ReactNode
}

export function HomeValueCard({ title, description, footer, tone, icon }: HomeValueCardProps) {
  return (
    <article className="value-card">
      <span className={`value-icon ${tone}`}>{icon}</span>
      <h3>{title}</h3>
      <p>{description}</p>
      <span className="value-footer">{footer}</span>
    </article>
  )
}