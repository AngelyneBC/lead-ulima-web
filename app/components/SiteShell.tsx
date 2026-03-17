import type { PropsWithChildren } from 'react'
import { SiteHeader } from './SiteHeader'

export function SiteShell({ children }: PropsWithChildren) {
  return (
    <div className="site-shell">
      <SiteHeader />

      <main>{children}</main>
    </div>
  )
}