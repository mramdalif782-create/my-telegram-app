import { requireOwnerSession } from '@/lib/serverV7';
import { NextResponse } from 'next/server';
import { createPublicFile, listPublicFiles } from "@/lib/downloads";

export const dynamic = "force-dynamic";

export async function GET() {
  const files = await listPublicFiles(24);
  return Response.json({ files });
}

export async function POST(request: Request) {
  const __rbacGuard = await requireOwnerSession(request);
  if (__rbacGuard instanceof NextResponse) return __rbacGuard;

  try {
    const payload = (await request.json()) as {
      title?: string;
      description?: string;
      fileName?: string;
      mimeType?: string;
      size?: number;
      thumbUrl?: string;
      url?: string;
      uploadId?: string;
      mediaAssetId?: string;
      category?: string;
    };

    if (!payload.title || !payload.fileName) {
      return Response.json(
        { error: "title and fileName are required" },
        { status: 400 },
      );
    }

    const file = await createPublicFile({
      title: payload.title,
      description: payload.description,
      fileName: payload.fileName,
      mimeType: payload.mimeType,
      size: payload.size,
      thumbUrl: payload.thumbUrl,
      url: payload.url,
      uploadId: payload.uploadId,
      mediaAssetId: payload.mediaAssetId,
      category: payload.category,
    });

    return Response.json({ file }, { status: 201 });
  } catch (error) {
    console.error("create public file failed", error);
    return Response.json({ error: "create failed" }, { status: 500 });
  }
}
