import { NextRequest, NextResponse } from 'next/server'
import {
  getAllComentariosAdmin,
  toggleComentarioAprobado,
  deleteComentario,
} from '@/lib/experiencias'
import { withAuth } from '@/lib/auth'

async function handler(req: NextRequest) {
  try {
    if (req.method === 'GET') {
      const data = await getAllComentariosAdmin()
      return NextResponse.json(data)
    }

    if (req.method === 'PUT') {
      const body = (await req.json()) as { id?: number; aprobado?: boolean }
      if (!body.id) return NextResponse.json({ error: 'ID required' }, { status: 400 })

      const result = await toggleComentarioAprobado(body.id, body.aprobado ?? false)
      return NextResponse.json(result)
    }

    if (req.method === 'DELETE') {
      const body = (await req.json()) as { id?: number }
      if (!body.id) return NextResponse.json({ error: 'ID required' }, { status: 400 })

      await deleteComentario(body.id)
      return NextResponse.json({ success: true, message: 'Comentario eliminado' })
    }

    return NextResponse.json({ error: 'Method not allowed' }, { status: 405 })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Error inesperado'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

export const GET = withAuth(handler)
export const PUT = withAuth(handler)
export const DELETE = withAuth(handler)
