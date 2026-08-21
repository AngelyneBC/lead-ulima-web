import { NextRequest, NextResponse } from 'next/server';

type AuthHandler = (req: NextRequest) => Promise<NextResponse> | NextResponse;

export function withAuth(handler: AuthHandler) {
  return async (req: NextRequest) => {
    const token =
      req.headers.get('authorization')?.replace('Bearer ', '') ||
      req.nextUrl.searchParams.get('accessKey');

    if (!token || token !== process.env.ADMIN_ACCESS_KEY) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    return handler(req);
  };
}
