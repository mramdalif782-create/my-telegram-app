import { requireOwnerSession } from '@/lib/serverV7';
import { NextResponse } from 'next/server';
import { db } from "@/db";
import { chats } from "@/db/schema";
import { eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

type Payload = {
  pinnedMessage?: string;
  isMuted?: boolean;
  isPinned?: boolean;
  unreadCount?: number;
};

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const __rbacGuard = await requireOwnerSession(request);
  if (__rbacGuard instanceof NextResponse) return __rbacGuard;

  try {
    const { id } = await params;
    const payload = (await request.json()) as Payload;
    const patch: Partial<typeof chats.$inferInsert> = {};

    if (typeof payload.pinnedMessage === "string")
      patch.pinnedMessage = payload.pinnedMessage;
    if (typeof payload.isMuted === "boolean") patch.isMuted = payload.isMuted;
    if (typeof payload.isPinned === "boolean") patch.isPinned = payload.isPinned;
    if (typeof payload.unreadCount === "number")
      patch.unreadCount = Math.max(0, Math.round(payload.unreadCount));

    const [row] = await db
      .update(chats)
      .set(patch)
      .where(eq(chats.id, id))
      .returning();

    if (!row) {
      return Response.json({ error: "chat not found" }, { status: 404 });
    }
    return Response.json({ ok: true });
  } catch (error) {
    console.error("patch chat failed", error);
    return Response.json({ error: "patch failed" }, { status: 500 });
  }
}
