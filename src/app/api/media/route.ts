import { requireOwnerSession } from '@/lib/serverV7';
import { NextResponse } from 'next/server';
import { randomUUID } from "node:crypto";
import { db } from "@/db";
import { mediaAssets } from "@/db/schema";
import { toMedia } from "@/lib/data";
import type { MediaKind } from "@/lib/types";
import { desc } from "drizzle-orm";

export const dynamic = "force-dynamic";

const KINDS: MediaKind[] = ["photo", "video", "audio", "document"];

export async function GET() {
  const __rbacGuard = await requireOwnerSession();
  if (__rbacGuard instanceof NextResponse) return __rbacGuard;

  const rows = await db
    .select()
    .from(mediaAssets)
    .orderBy(desc(mediaAssets.createdAt));
  return Response.json({ media: rows.map(toMedia) });
}

export async function POST(request: Request) {
  const __rbacGuard = await requireOwnerSession(request);
  if (__rbacGuard instanceof NextResponse) return __rbacGuard;

  try {
    const payload = (await request.json()) as {
      chatId?: string;
      uploaderId?: string;
      kind?: string;
      url?: string;
      thumbUrl?: string;
      fileName?: string;
      fileSize?: number;
      caption?: string;
      durationSec?: number;
    };

    const kind = KINDS.includes(payload.kind as MediaKind)
      ? (payload.kind as MediaKind)
      : "photo";

    const [row] = await db
      .insert(mediaAssets)
      .values({
        id: `md_${randomUUID()}`,
        chatId: payload.chatId ?? "",
        uploaderId: payload.uploaderId ?? "me",
        kind,
        url: payload.url ?? "",
        thumbUrl: payload.thumbUrl ?? payload.url ?? "",
        fileName: payload.fileName ?? "upload",
        fileSize: payload.fileSize ?? 0,
        caption: payload.caption ?? "",
        durationSec: payload.durationSec ?? 0,
        isFavorite: false,
      })
      .returning();

    return Response.json({ media: toMedia(row) }, { status: 201 });
  } catch (error) {
    console.error("create media failed", error);
    return Response.json({ error: "create failed" }, { status: 500 });
  }
}
