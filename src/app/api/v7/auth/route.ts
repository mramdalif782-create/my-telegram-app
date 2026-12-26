import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { signJwt, getSessionFromRequest } from '@/lib/serverV7';

const SESSION_COOKIE = 'aura_v7_session';

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function getExpectedOwnerPassword(): string {
  return process.env.AURA_OWNER_PASSWORD || process.env.ADMIN_PASSWORD || 'AuraVIP#2026';
}

export async function GET(req: NextRequest) {
  const session = await getSessionFromRequest(req);
  const isOwner = Boolean(session && (session.role === 'Founder' || session.role === 'Admin'));
  return NextResponse.json({
    ok: true,
    authenticated: isOwner,
    isOwner,
    user: isOwner ? { userId: session?.userId || 'usr-founder-1', email: session?.email || 'founder@auravip.local', role: session?.role || 'Founder' } : null,
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    if (body?.action === 'logout') {
      const res = NextResponse.json({ ok: true, authenticated: false, isOwner: false });
      res.cookies.set(SESSION_COOKIE, '', { httpOnly: true, sameSite: 'lax', path: '/', maxAge: 0 });
      return res;
    }

    const password = typeof body?.password === 'string' ? body.password : '';
    const email = typeof body?.email === 'string' && body.email.trim() ? body.email.trim() : 'founder@auravip.local';
    const userId = typeof body?.userId === 'string' && body.userId.trim() ? body.userId.trim() : 'usr-founder-1';
    const expected = getExpectedOwnerPassword();

    if (!password || !safeEqual(password, expected)) {
      return NextResponse.json(
        { ok: false, authenticated: false, isOwner: false, error: 'Invalid owner credentials' },
        { status: 401 }
      );
    }

    const token = await Promise.resolve(
      signJwt({
        userId,
        email,
        role: 'Founder',
        iat: Math.floor(Date.now() / 1000),
        exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 7,
      })
    );

    const res = NextResponse.json({
      ok: true,
      authenticated: true,
      isOwner: true,
      user: { userId, email, role: 'Founder' },
    });
    res.cookies.set(SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  } catch {
    return NextResponse.json({ ok: false, error: 'Authentication failed' }, { status: 400 });
  }
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true, authenticated: false, isOwner: false });
  res.cookies.set(SESSION_COOKIE, '', { httpOnly: true, sameSite: 'lax', path: '/', maxAge: 0 });
  return res;
}
