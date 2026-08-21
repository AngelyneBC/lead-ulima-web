import { NextResponse } from 'next/server';
import { getTeamMembers } from '@/lib/queries';
import cache, { getCacheKey } from '@/lib/cache';

export async function GET() {
  try {
    const cacheKey = getCacheKey('team', 'members', 'list');
    const cached = cache.get(cacheKey) as Array<Record<string, unknown>> | undefined;

    if (cached && (!Array.isArray(cached) || cached.length > 0)) {
      return NextResponse.json(cached);
    }

    const data = await getTeamMembers();
    if (!Array.isArray(data) || data.length > 0) {
      cache.set(cacheKey, data);
    }
    return NextResponse.json(data);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Error desconocido';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
