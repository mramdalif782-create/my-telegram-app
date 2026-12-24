import { NextResponse } from 'next/server';
import {
  checkRateLimit,
  getClientIp,
  recordApiTelemetry,
  signJwt,
  verifyJwt,
} from '@/lib/serverV7';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const start = Date.now();
  const ip = getClientIp(req);
  const cookieHeader = req.headers.get('cookie') || '';
  const match = cookieHeader.match(/aura_access_token=([^;]+)/);
  const authHeader = req.headers.get('authorization') || '';
  const bearer = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : '';
  const token = bearer || (match ? decodeURIComponent(match[1]) : '');
  const decoded = token ? verifyJwt(token) : null;

  recordApiTelemetry('/api/v7/auth', 'GET', decoded ? 200 : 200, ip, start);
  return NextResponse.json({
    authenticated: Boolean(decoded),
    session: decoded,
    ip,
  });
}

export async function POST(req: Request) {
  const start = Date.now();
  const ip = getClientIp(req);
  const rl = checkRateLimit(`auth:${ip}`, 30, 60_000);
  if (!rl.allowed) {
    recordApiTelemetry('/api/v7/auth', 'POST', 429, ip, start);
    return NextResponse.json(
      { error: 'Too many authentication attempts', retryAfterSec: rl.retryAfterSec },
      { status: 429 }
    );
  }

  try {
    const body = await req.json();
    const action = body?.action || 'login';

    if (action === 'logout') {
      const res = NextResponse.json({ ok: true, action: 'logout' });
      res.cookies.set('aura_access_token', '', { httpOnly: true, path: '/', maxAge: 0 });
      res.cookies.set('aura_refresh_token', '', { httpOnly: true, path: '/', maxAge: 0 });
      recordApiTelemetry('/api/v7/auth', 'POST', 200, ip, start);
      return res;
    }

    if (action === 'refresh') {
      const cookieHeader = req.headers.get('cookie') || '';
      const refMatch = cookieHeader.match(/aura_refresh_token=([^;]+)/);
      const refreshToken = body?.refreshToken || (refMatch ? decodeURIComponent(refMatch[1]) : '');
      const verified = refreshToken ? verifyJwt(refreshToken) : null;
      if (!verified || verified.type !== 'refresh') {
        recordApiTelemetry('/api/v7/auth', 'POST', 401, ip, start);
        return NextResponse.json({ error: 'Invalid or expired refresh token' }, { status: 401 });
      }
      const nextAccess = signJwt(
        { sub: verified.sub, email: verified.email, role: verified.role, type: 'access' },
        900
      );
      const res = NextResponse.json({
        ok: true,
        accessToken: nextAccess.token,
        expiresAt: nextAccess.exp,
        ip,
      });
      res.cookies.set('aura_access_token', nextAccess.token, {
        httpOnly: true,
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production',
        path: '/',
        maxAge: 900,
      });
      recordApiTelemetry('/api/v7/auth', 'POST', 200, ip, start);
      return res;
    }

    const userId = String(body?.userId || 'usr-founder-01');
    const email = String(body?.email || 'founder@auravip.app');
    const role = String(body?.role || 'Founder');

    const access = signJwt({ sub: userId, email, role, type: 'access' }, 900);
    const refresh = signJwt({ sub: userId, email, role, type: 'refresh' }, 60 * 60 * 24 * 14);

    const res = NextResponse.json({
      ok: true,
      accessToken: access.token,
      refreshToken: refresh.token,
      expiresAt: access.exp,
      ip,
      role,
    });

    res.cookies.set('aura_access_token', access.token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 900,
    });
    res.cookies.set('aura_refresh_token', refresh.token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 60 * 24 * 14,
    });

    recordApiTelemetry('/api/v7/auth', 'POST', 200, ip, start);
    return res;
  } catch (err) {
    recordApiTelemetry('/api/v7/auth', 'POST', 400, ip, start);
    return NextResponse.json({ error: 'Malformed auth request' }, { status: 400 });
  }
}
