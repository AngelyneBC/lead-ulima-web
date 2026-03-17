import { NextRequest, NextResponse } from 'next/server';
import { createContactInfo, updateContactInfo, deleteContactInfo } from '@/lib/queries';
import { invalidatePattern } from '@/lib/cache';
import { withAuth } from '@/lib/auth';

async function handler(req: NextRequest) {
  try {
    if (req.method === 'POST') {
      const data = await req.json();
      const result = await createContactInfo(data);
      invalidatePattern('contact:*');
      return NextResponse.json(result, { status: 201 });
    }

    if (req.method === 'PUT') {
      const data = await req.json();
      const id = data.id;
      if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 });

      const result = await updateContactInfo(id, data);
      invalidatePattern('contact:*');
      return NextResponse.json(result);
    }

    if (req.method === 'DELETE') {
      const data = await req.json();
      const id = data.id;
      if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 });

      await deleteContactInfo(id);
      invalidatePattern('contact:*');
      return NextResponse.json({}, { status: 204 });
    }

    return NextResponse.json({ error: 'Method not allowed' }, { status: 405 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export const POST = withAuth(handler) as any;
export const PUT = withAuth(handler) as any;
export const DELETE = withAuth(handler) as any;
