import { NextRequest, NextResponse } from 'next/server';
import { Resend } from 'resend';
import { createContactMessage } from '@/lib/queries';

const recipient = process.env.CONTACT_EMAIL || 'lead.at.ulima@gmail.com';

export async function POST(req: NextRequest) {
  try {
    const data = await req.json();

    if (!data.name || !data.email || !data.subject || !data.message) {
      return NextResponse.json({ error: 'Faltan campos requeridos' }, { status: 400 });
    }

    // 1. Guardar el mensaje en la base de datos NeonDB
    const result = await createContactMessage({
      name: data.name,
      email: data.email,
      subject: data.subject,
      message: data.message,
    });

    const resendApiKey = process.env.RESEND_API_KEY;

    if (!resendApiKey) {
      console.warn('RESEND_API_KEY no está configurada, pero el mensaje fue guardado en NeonDB.');
      return NextResponse.json({ ok: true, id: result.id, warning: 'Email no enviado por falta de API Key' }, { status: 201 });
    }

    // 2. Enviar correo a través de Resend
    const resend = new Resend(resendApiKey);

    const messageId = result?.id ? `(#${result.id})` : ''
    const { error: resendError } = await resend.emails.send({
      from: 'LEAD ULima Contacto <onboarding@resend.dev>',
      to: recipient,
      replyTo: data.email,
      subject: `[LEAD Ulima] Mensaje de ${data.name.trim()}: ${data.subject.trim()} ${messageId}`.trim(),
      text: `Nombre: ${data.name}\nCorreo: ${data.email}\nAsunto: ${data.subject}\n\nMensaje:\n${data.message}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #111; line-height: 1.6;">
          <h2 style="color: #d81b60; border-bottom: 2px solid #d81b60; padding-bottom: 8px;">Nuevo mensaje de contacto</h2>
          <p><strong>Nombre:</strong> ${data.name}</p>
          <p><strong>Correo electrónico:</strong> <a href="mailto:${data.email}">${data.email}</a></p>
          <p><strong>Asunto:</strong> ${data.subject}</p>
          <div style="margin-top: 16px; padding: 16px; background-color: #f5f5f7; border-radius: 8px; border-left: 4px solid #d81b60;">
            <p style="margin: 0; white-space: pre-wrap;">${data.message}</p>
          </div>
          <p style="margin-top: 24px; font-size: 0.85em; color: #777;">Enviado desde el formulario web de Lead At ULima.</p>
        </div>
      `,
    });

    if (resendError) {
      console.error('Error devuelto por Resend:', resendError);
      // Retornamos 201 porque el mensaje ya se registró en la base de datos
      return NextResponse.json({ ok: true, id: result.id, emailError: resendError.message }, { status: 201 });
    }

    return NextResponse.json({ ok: true, id: result.id }, { status: 201 });
  } catch (error: unknown) {
    console.error('Error al procesar mensaje de contacto:', error);
    return NextResponse.json({ error: 'No se pudo enviar el mensaje' }, { status: 500 });
  }
}
