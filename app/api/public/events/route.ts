import { NextResponse } from 'next/server';
import { getEvents } from '@/lib/queries';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET() {
  try {
    const data = await getEvents();
    return NextResponse.json(data);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Error desconocido';
    console.error('Error in /api/public/events:', message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

