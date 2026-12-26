import { requireOwnerSession } from '@/lib/serverV7';
import { NextResponse } from 'next/server';
import { getClientIp, recordApiTelemetry } from '@/lib/serverV7';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  const __rbacGuard = await requireOwnerSession(req);
  if (__rbacGuard instanceof NextResponse) return __rbacGuard;

  const start = Date.now();
  const ip = getClientIp(req);
  try {
    const body = await req.json();
    recordApiTelemetry('/api/v7/analytics', 'POST', 200, ip, start);
    return NextResponse.json({
      ok: true,
      recorded: true,
      event: body?.event || 'pageview',
      ip,
      timestamp: new Date().toISOString(),
    });
  } catch {
    recordApiTelemetry('/api/v7/analytics', 'POST', 400, ip, start);
    return NextResponse.json({ error: 'Invalid telemetry payload' }, { status: 400 });
  }
}
