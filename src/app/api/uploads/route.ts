import { requireOwnerSession } from '@/lib/serverV7';
import { NextResponse } from 'next/server';
import { randomUUID } from "node:crypto";
import { db } from "@/db";
import { uploads } from "@/db/schema";

export const dynamic = "force-dynamic";

const MAX_BYTES = 12 * 1024 * 1024;

export async function POST(request: Request) {
  const __rbacGuard = await requireOwnerSession(request);
  if (__rbacGuard instanceof NextResponse) return __rbacGuard;

  try {
    const form = await request.formData();
    const file = form.get("file");

    if (!(file instanceof File)) {
      return Response.json({ error: "file is required" }, { status: 400 });
    }
    if (file.size > MAX_BYTES) {
      return Response.json(
        { error: "File is too large. Max 12MB per file." },
        { status: 413 },
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const id = `u_${randomUUID()}`;

    await db.insert(uploads).values({
      id,
      fileName: file.name || "upload",
      mimeType: file.type || "application/octet-stream",
      size: file.size,
      data: buffer.toString("base64"),
    });

    return Response.json(
      {
        id,
        url: `/api/uploads/${id}`,
        fileName: file.name || "upload",
        mimeType: file.type || "application/octet-stream",
        size: file.size,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("upload failed", error);
    return Response.json({ error: "upload failed" }, { status: 500 });
  }
}
