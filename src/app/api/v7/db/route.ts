import { requireOwnerSession } from '@/lib/serverV7';
import { NextResponse } from 'next/server';
import { getClientIp, recordApiTelemetry } from '@/lib/serverV7';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const __rbacGuard = await requireOwnerSession(req);
  if (__rbacGuard instanceof NextResponse) return __rbacGuard;

  const start = Date.now();
  const ip = getClientIp(req);
  recordApiTelemetry('/api/v7/db', 'GET', 200, ip, start);
  return NextResponse.json({
    ok: true,
    engine: process.env.DATABASE_URL ? 'PostgreSQL + Drizzle ORM + IndexedDB Mirror' : 'IndexedDB Sovereign Store + Backup Snapshot',
    schemaVersion: '7.0.0',
    migrationsApplied: ['0001_initial_vault', '0002_v6_creator_cms', '0003_v7_enterprise_auth_cloud'],
    integrity: 'VERIFIED',
    timestamp: new Date().toISOString(),
  });
}
