import { NextRequest, NextResponse } from 'next/server'
import { Resend } from 'resend'
import { getComentariosAprobados, createComentario } from '@/lib/experiencias'
import { getPoolConnection } from '@/lib/db'

const recipient = process.env.CONTACT_EMAIL || 'lead.at.ulima@gmail.com'

export async function GET(req: NextRequest) {
  try {
    const experienciaId = req.nextUrl.searchParams.get('experiencia_id')
    if (!experienciaId) {
      return NextResponse.json({ error: 'experiencia_id es requerido' }, { status: 400 })
    }

    const data = await getComentariosAprobados(Number(experienciaId))
    return NextResponse.json(data)
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: 'Error al obtener comentarios' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      experiencia_id?: number
      nombre?: string
      contenido?: string
    }

    if (!body.experiencia_id || !body.nombre?.trim() || !body.contenido?.trim()) {
      return NextResponse.json(
        { error: 'experiencia_id, nombre y contenido son requeridos' },
        { status: 400 }
      )
    }

    // 1. Guardar el comentario en NeonDB (aprobado = false por defecto)
    const result = await createComentario({
      experiencia_id: body.experiencia_id,
      nombre: body.nombre.trim(),
      contenido: body.contenido.trim(),
    })

    // 2. Obtener el título de la entrada para incluirlo en el correo
    let tituloEntrada = `Entrada #${body.experiencia_id}`
    try {
      const client = await getPoolConnection()
      const { rows } = await client.query(
        'SELECT titulo FROM experiencias WHERE id = $1',
        [body.experiencia_id]
      )
      client.release()
      if (rows[0]?.titulo) tituloEntrada = rows[0].titulo
    } catch (e) {
      console.warn('No se pudo obtener el título de la entrada:', e)
    }

    // 3. Enviar notificación por email via Resend
    const resendApiKey = process.env.RESEND_API_KEY
    if (!resendApiKey) {
      console.warn('RESEND_API_KEY no está configurada. Comentario guardado sin notificación.')
      return NextResponse.json(result, { status: 201 })
    }

    const resend = new Resend(resendApiKey)
    const adminUrl = `${process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'}/admin/experiencias`

    const commentId = result?.id ? `(#${result.id})` : ''
    const { error: resendError } = await resend.emails.send({
      from: 'LEAD ULima <onboarding@resend.dev>',
      to: recipient,
      subject: `[LEAD ULima] Comentario de ${body.nombre.trim()} en "${tituloEntrada}" ${commentId}`.trim(),
      text: [
        'Nuevo comentario en Experiencia Lead',
        '',
        `Entrada: ${tituloEntrada}`,
        `Nombre: ${body.nombre.trim()}`,
        `Comentario: ${body.contenido.trim()}`,
        '',
        `Aprobar en el admin: ${adminUrl}`,
      ].join('\n'),
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #111; line-height: 1.6;">
          <h2 style="color: #a52475; border-bottom: 2px solid #a52475; padding-bottom: 8px;">
            Nuevo comentario en Experiencia Lead
          </h2>
          <p><strong>Entrada:</strong> ${tituloEntrada}</p>
          <p><strong>Nombre:</strong> ${body.nombre.trim()}</p>
          <div style="margin-top: 12px; padding: 16px; background-color: #f5f0f7; border-radius: 8px; border-left: 4px solid #a52475;">
            <p style="margin: 0; white-space: pre-wrap;">${body.contenido.trim()}</p>
          </div>
          <div style="margin-top: 28px; text-align: center;">
            <a
              href="${adminUrl}"
              style="
                display: inline-block;
                background: #a52475;
                color: #ffffff;
                padding: 14px 32px;
                border-radius: 999px;
                text-decoration: none;
                font-weight: 700;
                font-size: 1rem;
                box-shadow: 0 4px 18px rgba(165,36,117,0.35);
              "
            >
              Aprobar en el admin
            </a>
          </div>
          <p style="margin-top: 28px; font-size: 0.82em; color: #999;">
            Este comentario fue recibido en la web de Lead At ULima y está pendiente de aprobación.
          </p>
        </div>
      `,
    })

    if (resendError) {
      console.error('Error al enviar notificación de comentario:', resendError)
      // El comentario ya fue guardado; no fallamos la respuesta
      return NextResponse.json({ ...result, emailError: resendError.message }, { status: 201 })
    }

    return NextResponse.json(result, { status: 201 })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: 'Error al crear comentario' }, { status: 500 })
  }
}
