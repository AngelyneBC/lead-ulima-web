import type { PropsWithChildren } from 'react'

type SectionHeadingProps = PropsWithChildren<{
  title: string
  description?: string
  center?: boolean
}>

export function SectionHeading({ title, description, center, children }: SectionHeadingProps) {
  return (
    <header className={`section-heading${center ? ' center' : ''}`}>
      <h2>{title}</h2>
      {description ? <p>{description}</p> : null}
      {children}
    </header>
  )
}