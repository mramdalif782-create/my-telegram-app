import { requireOwnerSession } from '@/lib/serverV7';
import { NextResponse } from 'next/server';
import { db } from "@/db";
import { messages } from "@/db/schema";
import { toMessage } from "@/lib/data";
import type { Reaction } from "@/lib/types";
import { eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

type Payload = {
  reactions?: Reaction[];
  isPinned?: boolean;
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

    const patch: Partial<typeof messages.$inferInsert> = {};
    if (Array.isArray(payload.reactions)) patch.reactions = payload.reactions;
    if (typeof payload.isPinned === "boolean") patch.isPinned = payload.isPinned;

    const [row] = await db
      .update(messages)
      .set(patch)
      .where(eq(messages.id, id))
      .returning();

    if (!row) {
      return Response.json({ error: "message not found" }, { status: 404 });
    }
    return Response.json({ message: toMessage(row) });
  } catch (error) {
    console.error("patch message failed", error);
    return Response.json({ error: "patch failed" }, { status: 500 });
  }
}
