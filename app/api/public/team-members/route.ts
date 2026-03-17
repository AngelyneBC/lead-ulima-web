import { NextRequest, NextResponse } from 'next/server';
import { getTeamMembers } from '@/lib/queries';
import cache, { getCacheKey } from '@/lib/cache';

export async function GET(req: NextRequest) {
  try {
    const cacheKey = getCacheKey('team', 'members', 'list');
    const cached = cache.get(cacheKey) as any[] | undefined;
    
    if (cached && (!Array.isArray(cached) || cached.length > 0)) {
      return NextResponse.json(cached);
    }

    const data = await getTeamMembers();
    if (!Array.isArray(data) || data.length > 0) {
      cache.set(cacheKey, data);
    }
    return NextResponse.json(data);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
