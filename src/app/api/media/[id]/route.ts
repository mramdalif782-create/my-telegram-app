import { db } from "@/db";
import { mediaAssets, publicFiles } from "@/db/schema";
import { eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const payload = (await request.json()) as {
      isFavorite?: boolean;
      caption?: string;
    };
    const patch: Partial<typeof mediaAssets.$inferInsert> = {};
    if (typeof payload.isFavorite === "boolean")
      patch.isFavorite = payload.isFavorite;
    if (typeof payload.caption === "string") patch.caption = payload.caption;

    await db.update(mediaAssets).set(patch).where(eq(mediaAssets.id, id));
    return Response.json({ ok: true });
  } catch (error) {
    console.error("patch media failed", error);
    return Response.json({ error: "patch failed" }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    await db
      .delete(publicFiles)
      .where(eq(publicFiles.mediaAssetId, id));
    const [row] = await db
      .delete(mediaAssets)
      .where(eq(mediaAssets.id, id))
      .returning({ id: mediaAssets.id, size: mediaAssets.fileSize });
    return Response.json({ ok: true, freedBytes: row?.size ?? 0 });
  } catch (error) {
    console.error("delete media failed", error);
    return Response.json({ error: "delete failed" }, { status: 500 });
  }
}
