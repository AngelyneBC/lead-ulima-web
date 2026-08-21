import { NextResponse } from 'next/server';
import { getPillars } from '@/lib/queries';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET() {
  try {
    const data = await getPillars();
    return NextResponse.json(data);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Error desconocido';
    console.error('Error in /api/public/pillars:', message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

