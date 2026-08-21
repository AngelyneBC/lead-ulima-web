import { NextResponse } from 'next/server';
import { getEvents } from '@/lib/queries';
import cache, { getCacheKey } from '@/lib/cache';

export async function GET() {
  try {
    const cacheKey = getCacheKey('events', 'list');
    const cached = cache.get(cacheKey);

    if (cached) {
      return NextResponse.json(cached);
    }

    const data = await getEvents();
    cache.set(cacheKey, data);
    return NextResponse.json(data);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Error desconocido';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
