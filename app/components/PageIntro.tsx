import type { PropsWithChildren } from 'react'

type PageIntroProps = PropsWithChildren<{
  title: string
  description?: string
  className?: string
}>

export function PageIntro({ title, description, className, children }: PageIntroProps) {
  const composedClassName = ['section-card', 'section-intro', className]
    .filter(Boolean)
    .join(' ')

  return (
    <section className={composedClassName}>
      <h1>{title}</h1>
      {description ? <p>{description}</p> : null}
      {children}
    </section>
  )
}