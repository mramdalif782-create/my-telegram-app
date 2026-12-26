import { requireOwnerSession } from '@/lib/serverV7';
import { NextResponse } from 'next/server';
import { getClientIp, getConfiguredCloudProviders, recordApiTelemetry } from '@/lib/serverV7';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const __rbacGuard = await requireOwnerSession(req);
  if (__rbacGuard instanceof NextResponse) return __rbacGuard;

  const start = Date.now();
  const ip = getClientIp(req);
  const providers = getConfiguredCloudProviders();
  recordApiTelemetry('/api/v7/storage', 'GET', 200, ip, start);
  return NextResponse.json({
    ok: true,
    providers,
    maxRecommendedChunkBytes: 2 * 1024 * 1024,
    supportsLargeFilesUpTo: '10GB+',
  });
}

export async function POST(req: Request) {
  const __rbacGuard = await requireOwnerSession(req);
  if (__rbacGuard instanceof NextResponse) return __rbacGuard;

  const start = Date.now();
  const ip = getClientIp(req);
  try {
    const body = await req.json();
    const provider = String(body?.provider || 'local_idb');
    const fileName = String(body?.fileName || 'asset.bin');
    const sizeBytes = Number(body?.sizeBytes || 0);

    const providers = getConfiguredCloudProviders();
    const cloudConfigured = Boolean((providers as Record<string, boolean>)[provider]) && provider !== 'local_idb';

    recordApiTelemetry('/api/v7/storage', 'POST', 200, ip, start);
    return NextResponse.json({
      ok: true,
      provider,
      cloudConfigured,
      uploadMode: cloudConfigured ? 'multipart_direct' : 'indexeddb_chunked_sync',
      objectKey: `vault/${Date.now()}-${fileName.replace(/[^a-zA-Z0-9._-]/g, '_')}`,
      sizeBytes,
    });
  } catch {
    recordApiTelemetry('/api/v7/storage', 'POST', 400, ip, start);
    return NextResponse.json({ error: 'Invalid storage request' }, { status: 400 });
  }
}
