import { requireOwnerSession } from '@/lib/serverV7';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  const __rbacGuard = await requireOwnerSession();
  if (__rbacGuard instanceof NextResponse) return __rbacGuard;

  return NextResponse.json({
    openapi: '3.1.0',
    info: {
      title: 'Aura VIP Secret Lounge V7.0 Enterprise API',
      version: '7.0.0',
    },
    endpoints: [
      { method: 'GET/POST', path: '/api/v7/auth', description: 'JWT Login, Refresh Token, Cookie Session & Logout' },
      { method: 'POST', path: '/api/v7/upload/chunk', description: 'Resumable Chunked Upload Receiver (2GB-10GB+)' },
      { method: 'GET/POST', path: '/api/v7/storage', description: 'Multi-Cloud Storage Adapter (S3, R2, Supabase, Firebase, B2, Local)' },
      { method: 'GET', path: '/api/v7/system', description: 'System Health, Memory Telemetry & Rate-Limit Logs' },
      { method: 'POST', path: '/api/v7/analytics', description: 'Real-Time Download & Visitor Telemetry Event Collector' },
      { method: 'GET', path: '/api/v7/db', description: 'Database Migration Status, Schema Version & Integrity Check' },
      { method: 'GET', path: '/api/v7/docs', description: 'OpenAPI 3.1 Endpoint Directory' },
    ],
  });
}
