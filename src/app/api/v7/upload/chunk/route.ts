import { requireOwnerSession } from '@/lib/serverV7';
import { NextResponse } from 'next/server';
import { checkRateLimit, getClientIp, recordApiTelemetry } from '@/lib/serverV7';

export const dynamic = 'force-dynamic';

// Tracks active chunked sessions in ephemeral server memory (serverless-safe fallback returns chunk receipt)
const chunkLedger = new Map<
  string,
  { fileName: string; totalChunks: number; received: Set<number>; provider: string; totalBytes: number }
>();

export async function POST(req: Request) {
  const __rbacGuard = await requireOwnerSession(req);
  if (__rbacGuard instanceof NextResponse) return __rbacGuard;

  const start = Date.now();
  const ip = getClientIp(req);
  const rl = checkRateLimit(`chunk:${ip}`, 300, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: 'Chunk rate limit exceeded' }, { status: 429 });
  }

  try {
    const form = await req.formData();
    const uploadId = String(form.get('uploadId') || '');
    const chunkIndex = Number(form.get('chunkIndex') ?? -1);
    const totalChunks = Number(form.get('totalChunks') ?? 1);
    const fileName = String(form.get('fileName') || 'file.bin');
    const provider = String(form.get('provider') || 'local_idb');
    const chunk = form.get('chunk');

    if (!uploadId || chunkIndex < 0 || !(chunk instanceof Blob)) {
      recordApiTelemetry('/api/v7/upload/chunk', 'POST', 400, ip, start);
      return NextResponse.json({ error: 'Invalid chunk payload' }, { status: 400 });
    }

    const session = chunkLedger.get(uploadId) || {
      fileName,
      totalChunks,
      received: new Set<number>(),
      provider,
      totalBytes: 0,
    };
    session.received.add(chunkIndex);
    session.totalBytes += chunk.size;
    chunkLedger.set(uploadId, session);

    const completed = session.received.size >= totalChunks;
    if (completed) {
      chunkLedger.delete(uploadId);
    }

    recordApiTelemetry('/api/v7/upload/chunk', 'POST', 200, ip, start);
    return NextResponse.json({
      ok: true,
      uploadId,
      chunkIndex,
      receivedCount: session.received.size,
      totalChunks,
      completed,
      provider,
      bytesReceived: chunk.size,
    });
  } catch {
    recordApiTelemetry('/api/v7/upload/chunk', 'POST', 500, ip, start);
    return NextResponse.json({ error: 'Chunk processing failed' }, { status: 500 });
  }
}
