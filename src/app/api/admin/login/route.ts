import { NextResponse } from 'next/server';
import { ADMIN_COOKIE_NAME, isValidAdminKey } from '@/lib/admin-auth';

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  if (!isValidAdminKey(body.key)) {
    return NextResponse.json({ error: 'invalid admin key' }, { status: 401 });
  }
  const res = NextResponse.json({ ok: true });
  res.cookies.set(ADMIN_COOKIE_NAME, body.key, { httpOnly: true, sameSite: 'lax', secure: false, path: '/', maxAge: 60 * 60 * 8 });
  return res;
}
