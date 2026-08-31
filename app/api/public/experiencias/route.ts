import { NextResponse } from 'next/server'
import { getExperiencias } from '@/lib/experiencias'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const data = await getExperiencias()
    return NextResponse.json(data)
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: 'Error al obtener experiencias' }, { status: 500 })
  }
}
