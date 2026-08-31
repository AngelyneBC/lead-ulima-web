import { NextRequest, NextResponse } from 'next/server';

type AuthHandler = (req: NextRequest) => Promise<NextResponse> | NextResponse;

export function withAuth(handler: AuthHandler) {
  return async (req: NextRequest) => {
    const token =
      req.headers.get('authorization')?.replace('Bearer ', '') ||
      req.nextUrl.searchParams.get('accessKey');

    const validKeys = [process.env.ADMIN_ACCESS_KEY, process.env.MARKETING_KEY].filter(Boolean);

    if (!token || !validKeys.includes(token)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    return handler(req);
  };
}
