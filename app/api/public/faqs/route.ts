import { NextRequest, NextResponse } from 'next/server';
import { getFAQs } from '@/lib/queries';
import cache, { getCacheKey } from '@/lib/cache';

export async function GET(req: NextRequest) {
  try {
    const cacheKey = getCacheKey('faqs', 'list');
    const cached = cache.get(cacheKey);
    
    if (cached) {
      return NextResponse.json(cached);
    }

    const data = await getFAQs();
    cache.set(cacheKey, data);
    return NextResponse.json(data);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
