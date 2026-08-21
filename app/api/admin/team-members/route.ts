import { NextRequest, NextResponse } from 'next/server';
import { createTeamMember, updateTeamMember, deleteTeamMember } from '@/lib/queries';
import { invalidatePattern } from '@/lib/cache';
import { withAuth } from '@/lib/auth';

type TeamMemberPayload = {
  id?: number;
  name?: string;
  role?: string;
  image?: string | null;
  bio?: string | null;
  meta?: string | null;
  profile_url?: string | null;
  order?: number;
};

async function handler(req: NextRequest) {
  try {
    if (req.method === 'POST') {
      const data = (await req.json()) as TeamMemberPayload;
      const result = await createTeamMember(data);
      invalidatePattern('team:*');
      return NextResponse.json(result, { status: 201 });
    }

    if (req.method === 'PUT') {
      const data = (await req.json()) as TeamMemberPayload;
      const id = data.id;
      if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 });

      const result = await updateTeamMember(id, data);
      invalidatePattern('team:*');
      return NextResponse.json(result);
    }

    if (req.method === 'DELETE') {
      const data = (await req.json()) as { id?: number };
      const id = data.id;
      if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 });

      await deleteTeamMember(id);
      invalidatePattern('team:*');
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
