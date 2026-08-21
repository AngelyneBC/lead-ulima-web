import { NextRequest, NextResponse } from 'next/server';
import { createSocialLink, updateSocialLink, deleteSocialLink } from '@/lib/queries';
import { invalidatePattern } from '@/lib/cache';
import { withAuth } from '@/lib/auth';

type SocialLinkPayload = {
  id?: number;
  platform?: string;
  url?: string;
  handle?: string | null;
  icon?: string | null;
  order?: number;
  published?: boolean;
};

async function handler(req: NextRequest) {
  try {
    if (req.method === 'POST') {
      const data = (await req.json()) as SocialLinkPayload;
      const result = await createSocialLink(data);
      invalidatePattern('social:*');
      return NextResponse.json(result, { status: 201 });
    }

    if (req.method === 'PUT') {
      const data = (await req.json()) as SocialLinkPayload;
      const id = data.id;
      if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 });

      const result = await updateSocialLink(id, data);
      invalidatePattern('social:*');
      return NextResponse.json(result);
    }

    if (req.method === 'DELETE') {
      const data = (await req.json()) as { id?: number };
      const id = data.id;
      if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 });

      await deleteSocialLink(id);
      invalidatePattern('social:*');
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
