import { NextResponse } from 'next/server';
import { getFAQs } from '@/lib/queries';
import cache, { getCacheKey } from '@/lib/cache';

export async function GET() {
  try {
    const cacheKey = getCacheKey('faqs', 'list');
    const cached = cache.get(cacheKey);

    if (cached) {
      return NextResponse.json(cached);
    }

    const data = await getFAQs();
    cache.set(cacheKey, data);
    return NextResponse.json(data);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Error desconocido';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
