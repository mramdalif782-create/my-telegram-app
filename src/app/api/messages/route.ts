import { requireOwnerSession } from '@/lib/serverV7';
import { NextResponse } from 'next/server';
import { randomUUID } from "node:crypto";
import { db } from "@/db";
import { chats, messages } from "@/db/schema";
import { toMessage } from "@/lib/data";
import type { MessageKind } from "@/lib/types";
import { eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

const KINDS: MessageKind[] = ["text", "photo", "video", "audio", "document"];

type Payload = {
  chatId?: string;
  senderId?: string;
  kind?: string;
  body?: string;
  mediaUrl?: string;
  thumbUrl?: string;
  fileName?: string;
  fileSize?: number;
  durationSec?: number;
};

export async function POST(request: Request) {
  const __rbacGuard = await requireOwnerSession(request);
  if (__rbacGuard instanceof NextResponse) return __rbacGuard;

  try {
    const payload = (await request.json()) as Payload;
    if (!payload.chatId) {
      return Response.json({ error: "chatId is required" }, { status: 400 });
    }

    const kind = KINDS.includes(payload.kind as MessageKind)
      ? (payload.kind as MessageKind)
      : "text";

    const [row] = await db
      .insert(messages)
      .values({
        id: `m_${randomUUID()}`,
        chatId: payload.chatId,
        senderId: payload.senderId || "me",
        kind,
        body: payload.body ?? "",
        mediaUrl: payload.mediaUrl ?? "",
        thumbUrl: payload.thumbUrl ?? "",
        fileName: payload.fileName ?? "",
        fileSize: payload.fileSize ?? 0,
        durationSec: payload.durationSec ?? 0,
        views: 0,
        reactions: [],
      })
      .returning();

    await db
      .update(chats)
      .set({ lastMessageAt: row.createdAt })
      .where(eq(chats.id, payload.chatId));

    return Response.json({ message: toMessage(row) }, { status: 201 });
  } catch (error) {
    console.error("send message failed", error);
    return Response.json({ error: "send failed" }, { status: 500 });
  }
}
