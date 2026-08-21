import { NextRequest, NextResponse } from 'next/server';
import { createEvent, updateEvent, deleteEvent } from '@/lib/queries';
import { invalidatePattern } from '@/lib/cache';
import { withAuth } from '@/lib/auth';

type EventPayload = {
  id?: number;
  title?: string;
  description?: string;
  image?: string | null;
  date?: string | null;
  location?: string | null;
  category?: string | null;
};

async function handler(req: NextRequest) {
  try {
    if (req.method === 'POST') {
      const data = (await req.json()) as EventPayload;
      const result = await createEvent(data);
      invalidatePattern('events:*');
      return NextResponse.json(result, { status: 201 });
    }

    if (req.method === 'PUT') {
      const data = (await req.json()) as EventPayload;
      const id = data.id;
      if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 });

      const result = await updateEvent(id, data);
      invalidatePattern('events:*');
      return NextResponse.json(result);
    }

    if (req.method === 'DELETE') {
      const data = (await req.json()) as { id?: number };
      const id = data.id;
      if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 });

      await deleteEvent(id);
      invalidatePattern('events:*');
      return NextResponse.json({}, { status: 204 });
    }

    return NextResponse.json({ error: 'Method not allowed' }, { status: 405 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Error inesperado';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export const POST = withAuth(handler);
export const PUT = withAuth(handler);
export const DELETE = withAuth(handler);
