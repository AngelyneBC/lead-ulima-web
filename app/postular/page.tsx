
import { PostularClosed } from '@/postular/_components/PostularClosed'
import { PostularComingSoon } from '@/postular/_components/PostularComingSoon'
import { PostularOpen } from '@/postular/_components/PostularOpen'
import { getPostulacionConfig } from '@/lib/postulacion'

export const dynamic = 'force-dynamic'

export default async function PostularPage() {
  const config = await getPostulacionConfig()
  if (config.status === 'open') return <PostularOpen config={config} />
  if (config.status === 'coming_soon') return <PostularComingSoon config={config} />
  return <PostularClosed config={config} />
}

