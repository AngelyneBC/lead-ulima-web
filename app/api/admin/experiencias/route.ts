import { NextRequest, NextResponse } from 'next/server'
import {
  getAllExperienciasAdmin,
  createExperiencia,
  updateExperiencia,
  deleteExperiencia,
} from '@/lib/experiencias'
import { withAuth } from '@/lib/auth'

type ExperienciaPayload = {
  id?: number
  slug?: string
  titulo?: string
  tipo?: string
  fecha?: string
  resumen?: string
  contenido?: string
  imagen_principal?: string | null
  video_url?: string | null
  publicado?: boolean
  orden?: number
}

async function handler(req: NextRequest) {
  try {
    if (req.method === 'GET') {
      const data = await getAllExperienciasAdmin()
      return NextResponse.json(data)
    }

    if (req.method === 'POST') {
      const data = (await req.json()) as ExperienciaPayload
      const result = await createExperiencia(data)
      return NextResponse.json(result, { status: 201 })
    }

    if (req.method === 'PUT') {
      const data = (await req.json()) as ExperienciaPayload
      const id = data.id
      if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 })

      const updateData = { ...data }
      delete updateData.id
      const result = await updateExperiencia(id, updateData)
      return NextResponse.json(result)
    }

    if (req.method === 'DELETE') {
      const data = (await req.json()) as { id?: number }
      const id = data.id
      if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 })

      await deleteExperiencia(id)
      return NextResponse.json({ success: true, message: 'Experiencia eliminada' })
    }

    return NextResponse.json({ error: 'Method not allowed' }, { status: 405 })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Error inesperado'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

export const GET = withAuth(handler)
export const POST = withAuth(handler)
export const PUT = withAuth(handler)
export const DELETE = withAuth(handler)