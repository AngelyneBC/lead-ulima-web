import { NextRequest, NextResponse } from 'next/server';
import { getContactMessages, deleteContactMessage } from '@/lib/queries';
import { withAuth } from '@/lib/auth';

async function handler(req: NextRequest) {
  try {
    if (req.method === 'GET') {
      const data = await getContactMessages();
      return NextResponse.json(data);
    }

    if (req.method === 'DELETE') {
      const data = (await req.json()) as { id?: number };
      const id = data.id;
      if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 });

      await deleteContactMessage(id);
      return NextResponse.json({}, { status: 204 });
    }

    return NextResponse.json({ error: 'Method not allowed' }, { status: 405 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Error inesperado';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export const GET = withAuth(handler);
export const DELETE = withAuth(handler);
