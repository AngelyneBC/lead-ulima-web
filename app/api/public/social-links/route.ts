import { NextResponse } from 'next/server';
import { getSocialLinks } from '@/lib/queries';
import cache, { getCacheKey } from '@/lib/cache';

export async function GET() {
  try {
    const cacheKey = getCacheKey('social', 'links', 'list');
    const cached = cache.get(cacheKey) as Array<Record<string, unknown>> | undefined;

    if (cached && (!Array.isArray(cached) || cached.length > 0)) {
      return NextResponse.json(cached);
    }

    const data = await getSocialLinks();
    if (!Array.isArray(data) || data.length > 0) {
      cache.set(cacheKey, data);
    }
    return NextResponse.json(data);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Error desconocido';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
