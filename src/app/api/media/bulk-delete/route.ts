import { db } from "@/db";
import { mediaAssets, publicFiles } from "@/db/schema";
import { inArray } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const payload = (await request.json()) as { ids?: unknown };
    const ids = Array.isArray(payload.ids)
      ? payload.ids.filter((id): id is string => typeof id === "string")
      : [];

    if (ids.length === 0) {
      return Response.json({ error: "ids is required" }, { status: 400 });
    }

    // Remove any public download links that pointed at these assets.
    await db.delete(publicFiles).where(inArray(publicFiles.mediaAssetId, ids));

    const deleted = await db
      .delete(mediaAssets)
      .where(inArray(mediaAssets.id, ids))
      .returning({
        id: mediaAssets.id,
        size: mediaAssets.fileSize,
      });

    const freedBytes = deleted.reduce((sum, row) => sum + row.size, 0);

    return Response.json({
      ok: true,
      deleted: deleted.length,
      freedBytes,
    });
  } catch (error) {
    console.error("bulk delete failed", error);
    return Response.json({ error: "bulk delete failed" }, { status: 500 });
  }
}
