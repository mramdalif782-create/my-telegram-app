import { requireOwnerSession } from '@/lib/serverV7';
import { NextResponse } from 'next/server';
import {
  getApiTelemetry,
  getClientIp,
  getConfiguredCloudProviders,
  recordApiTelemetry,
} from '@/lib/serverV7';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const __rbacGuard = await requireOwnerSession(req);
  if (__rbacGuard instanceof NextResponse) return __rbacGuard;

  const start = Date.now();
  const ip = getClientIp(req);
  const mem = process.memoryUsage();
  recordApiTelemetry('/api/v7/system', 'GET', 200, ip, start);

  return NextResponse.json({
    status: 'HEALTHY',
    version: '7.0.0-enterprise',
    uptimeSec: Math.floor(process.uptime()),
    nodeVersion: process.version,
    memoryRssMb: Math.round(mem.rss / (1024 * 1024)),
    memoryHeapUsedMb: Math.round(mem.heapUsed / (1024 * 1024)),
    cloudProviders: getConfiguredCloudProviders(),
    recentApiRequests: getApiTelemetry().slice(0, 30),
    timestamp: new Date().toISOString(),
  });
}
