import { NextRequest, NextResponse } from 'next/server';
import nodemailer from 'nodemailer';
import { createContactMessage } from '@/lib/queries';

const recipient = process.env.CONTACT_EMAIL || 'lead.at.ulima@gmail.com';

export async function POST(req: NextRequest) {
  try {
    const data = await req.json();

    if (!data.name || !data.email || !data.subject || !data.message) {
      return NextResponse.json({ error: 'Faltan campos requeridos' }, { status: 400 });
    }

    const result = await createContactMessage({
      name: data.name,
      email: data.email,
      subject: data.subject,
      message: data.message,
    });

    const gmailUser = process.env.GMAIL_USER;
    const gmailAppPassword = process.env.GMAIL_APP_PASSWORD;

    if (!gmailUser || !gmailAppPassword) {
      return NextResponse.json(
        { error: 'El servicio de correo no está configurado. Contacta al administrador.' },
        { status: 503 }
      );
    }

    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: gmailUser,
        pass: gmailAppPassword,
      },
    });

    await transporter.sendMail({
      from: gmailUser,
      to: recipient,
      replyTo: data.email,
      subject: `[LEAD Ulima] ${data.subject}`,
      text: `Nombre: ${data.name}\nCorreo: ${data.email}\n\n${data.message}`,
      html: `<h2>Nuevo mensaje de contacto</h2><p><strong>Nombre:</strong> ${data.name}</p><p><strong>Correo:</strong> ${data.email}</p><p><strong>Asunto:</strong> ${data.subject}</p><p>${data.message.replace(/\n/g, '<br />')}</p>`,
    });

    return NextResponse.json({ ok: true, id: result.id }, { status: 201 });
  } catch (error: unknown) {
    console.error('Error al enviar mensaje de contacto:', error);
    return NextResponse.json({ error: 'No se pudo enviar el mensaje' }, { status: 500 });
  }
}
