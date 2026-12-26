import crypto from 'node:crypto';

const AUTH_SECRET =
  process.env.AURA_JWT_SECRET ||
  process.env.NEXTAUTH_SECRET ||
  'aura-vip-v7-enterprise-default-signing-key-change-in-prod';

export interface JwtPayload {
  sub: string;
  email: string;
  role: string;
  type: 'access' | 'refresh';
  iat: number;
  exp: number;
}

function base64UrlEncode(input: Buffer | string): string {
  return Buffer.from(input)
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '');
}

function base64UrlDecode(str: string): Buffer {
  const padded = str.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((str.length + 3) % 4);
  return Buffer.from(padded, 'base64');
}

export function signJwt(
  payload: Omit<JwtPayload, 'iat' | 'exp'>,
  ttlSeconds = 900
): { token: string; exp: number } {
  const iat = Math.floor(Date.now() / 1000);
  const exp = iat + ttlSeconds;
  const fullPayload: JwtPayload = { ...payload, iat, exp };
  const header = base64UrlEncode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const body = base64UrlEncode(JSON.stringify(fullPayload));
  const sig = crypto
    .createHmac('sha256', AUTH_SECRET)
    .update(`${header}.${body}`)
    .digest();
  return { token: `${header}.${body}.${base64UrlEncode(sig)}`, exp: exp * 1000 };
}

export function verifyJwt(token: string): JwtPayload | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const [header, body, sig] = parts;
    const expected = crypto
      .createHmac('sha256', AUTH_SECRET)
      .update(`${header}.${body}`)
      .digest();
    const actual = base64UrlDecode(sig);
    if (expected.length !== actual.length || !crypto.timingSafeEqual(expected, actual)) {
      return null;
    }
    const parsed = JSON.parse(base64UrlDecode(body).toString('utf8')) as JwtPayload;
    if (!parsed.exp || parsed.exp < Math.floor(Date.now() / 1000)) return null;
    return parsed;
  } catch {
    return null;
  }
}

// In-memory sliding-window rate limiter & structured telemetry store
const rateBuckets = new Map<string, number[]>();
const apiLogs: Array<{
  id: string;
  route: string;
  method: string;
  status: number;
  ip: string;
  latencyMs: number;
  timestamp: string;
}> = [];

export function checkRateLimit(key: string, maxRequests = 60, windowMs = 60_000): {
  allowed: boolean;
  remaining: number;
  retryAfterSec: number;
} {
  const now = Date.now();
  const prev = (rateBuckets.get(key) || []).filter((ts) => now - ts < windowMs);
  if (prev.length >= maxRequests) {
    const retryAfterSec = Math.ceil((windowMs - (now - prev[0])) / 1000);
    rateBuckets.set(key, prev);
    return { allowed: false, remaining: 0, retryAfterSec };
  }
  prev.push(now);
  rateBuckets.set(key, prev);
  return { allowed: true, remaining: maxRequests - prev.length, retryAfterSec: 0 };
}

export function getClientIp(req: Request): string {
  const fwd = req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || '';
  return fwd.split(',')[0].trim() || '127.0.0.1';
}

export function recordApiTelemetry(
  route: string,
  method: string,
  status: number,
  ip: string,
  startedAt: number
) {
  apiLogs.unshift({
    id: `req_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    route,
    method,
    status,
    ip,
    latencyMs: Math.max(1, Date.now() - startedAt),
    timestamp: new Date().toISOString(),
  });
  if (apiLogs.length > 100) apiLogs.length = 100;
}

export function getApiTelemetry() {
  return apiLogs;
}

export function getConfiguredCloudProviders() {
  return {
    aws_s3: Boolean(process.env.AWS_S3_BUCKET && process.env.AWS_ACCESS_KEY_ID),
    cloudflare_r2: Boolean(process.env.R2_BUCKET && process.env.R2_ACCOUNT_ID),
    supabase: Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY),
    firebase: Boolean(process.env.FIREBASE_STORAGE_BUCKET),
    backblaze: Boolean(process.env.B2_BUCKET && process.env.B2_KEY_ID),
    local_idb: true,
  };
}


export async function getSessionFromRequest(req?: Request) {
  try {
    let cookieHeader = req?.headers?.get('cookie') || '';
    let authHeader = req?.headers?.get('authorization') || '';
    if (!cookieHeader && !authHeader) {
      try {
        const { cookies, headers } = await import('next/headers');
        const cStore = await cookies();
        const hStore = await headers();
        const sessionCookie = cStore.get('aura_v7_session')?.value;
        if (sessionCookie) cookieHeader = 'aura_v7_session=' + sessionCookie;
        authHeader = hStore.get('authorization') || '';
      } catch {
        // outside request context
      }
    }
    let token = '';
    if (authHeader.toLowerCase().startsWith('bearer ')) {
      token = authHeader.slice(7).trim();
    } else if (cookieHeader) {
      const parts = cookieHeader.split(';');
      for (const p of parts) {
        const idx = p.indexOf('=');
        if (idx > -1 && p.slice(0, idx).trim() === 'aura_v7_session') {
          token = decodeURIComponent(p.slice(idx + 1).trim());
          break;
        }
      }
    }
    if (!token) return null;
    const raw: any = await Promise.resolve(verifyJwt(token));
    if (!raw) return null;
    const payload = typeof raw === 'object' && 'payload' in raw ? (raw.valid ? raw.payload : null) : raw;
    if (!payload || typeof payload !== 'object') return null;
    if (payload.exp && typeof payload.exp === 'number' && payload.exp * 1000 < Date.now()) {
      return null;
    }
    return payload as { userId?: string; email?: string; role?: string; exp?: number };
  } catch {
    return null;
  }
}

export async function requireOwnerSession(req?: Request) {
  const session = await getSessionFromRequest(req);
  if (!session || (session.role !== 'Founder' && session.role !== 'Admin')) {
    const { NextResponse } = await import('next/server');
    return NextResponse.json(
      { ok: false, error: 'Unauthorized: Owner authentication required' },
      { status: 401 }
    );
  }
  return session;
}
