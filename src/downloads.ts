import { db } from "@/db";
import { and, desc, eq, ne, or, sql } from "drizzle-orm";
import { publicFiles, uploads } from "@/db/schema";
import type { PublicFile } from "@/lib/types";

export function toPublicFile(
  row: typeof publicFiles.$inferSelect,
): PublicFile {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    description: row.description,
    fileName: row.fileName,
    mimeType: row.mimeType,
    size: row.size,
    thumbUrl: row.thumbUrl,
    url: row.url,
    uploadId: row.uploadId,
    mediaAssetId: row.mediaAssetId,
    category: row.category,
    downloadCount: row.downloadCount,
    isFeatured: row.isFeatured,
    createdAt: row.createdAt.toISOString(),
  };
}

export function slugify(input: string): string {
  const base = input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
  const suffix = Math.random().toString(36).slice(2, 6);
  return `${base || "file"}-${suffix}`;
}

export async function getPublicFileBySlug(
  slug: string,
): Promise<PublicFile | null> {
  const [row] = await db
    .select()
    .from(publicFiles)
    .where(eq(publicFiles.slug, slug))
    .limit(1);
  return row ? toPublicFile(row) : null;
}

export async function getRelatedFiles(
  file: PublicFile,
  limit = 4,
): Promise<PublicFile[]> {
  const rows = await db
    .select()
    .from(publicFiles)
    .where(
      and(
        ne(publicFiles.id, file.id),
        or(
          eq(publicFiles.category, file.category),
          eq(publicFiles.isFeatured, true),
        ),
      ),
    )
    .orderBy(desc(publicFiles.downloadCount))
    .limit(limit);
  const related = rows.map(toPublicFile);
  if (related.length >= limit) return related;

  const fillers = await db
    .select()
    .from(publicFiles)
    .where(ne(publicFiles.id, file.id))
    .orderBy(desc(publicFiles.createdAt))
    .limit(limit);

  const seen = new Set([file.id, ...related.map((r) => r.id)]);
  for (const filler of fillers) {
    if (related.length >= limit) break;
    if (!seen.has(filler.id)) {
      related.push(toPublicFile(filler));
      seen.add(filler.id);
    }
  }
  return related;
}

export async function listPublicFiles(limit = 24): Promise<PublicFile[]> {
  const rows = await db
    .select()
    .from(publicFiles)
    .orderBy(desc(publicFiles.createdAt))
    .limit(limit);
  return rows.map(toPublicFile);
}

export async function getUploadBytes(
  uploadId: string,
): Promise<{ buffer: Buffer; fileName: string; mimeType: string } | null> {
  if (!uploadId) return null;
  const [row] = await db
    .select()
    .from(uploads)
    .where(eq(uploads.id, uploadId))
    .limit(1);
  if (!row) return null;
  return {
    buffer: Buffer.from(row.data, "base64"),
    fileName: row.fileName,
    mimeType: row.mimeType,
  };
}

export async function bumpDownloadCount(id: string): Promise<number> {
  const [row] = await db
    .update(publicFiles)
    .set({ downloadCount: sql`${publicFiles.downloadCount} + 1` })
    .where(eq(publicFiles.id, id))
    .returning({ downloadCount: publicFiles.downloadCount });
  return row?.downloadCount ?? 0;
}

export async function createPublicFile(input: {
  title: string;
  description?: string;
  fileName: string;
  mimeType?: string;
  size?: number;
  thumbUrl?: string;
  url?: string;
  uploadId?: string;
  mediaAssetId?: string;
  category?: string;
}): Promise<PublicFile> {
  if (input.mediaAssetId) {
    const [existing] = await db
      .select()
      .from(publicFiles)
      .where(eq(publicFiles.mediaAssetId, input.mediaAssetId))
      .limit(1);
    if (existing) return toPublicFile(existing);
  }

  const slug = slugify(input.title);
  const [row] = await db
    .insert(publicFiles)
    .values({
      id: `pf_${Math.random().toString(36).slice(2, 10)}`,
      slug,
      title: input.title,
      description: input.description ?? "",
      fileName: input.fileName,
      mimeType: input.mimeType ?? "application/octet-stream",
      size: input.size ?? 0,
      thumbUrl: input.thumbUrl ?? "",
      url: input.url ?? "",
      uploadId: input.uploadId ?? "",
      mediaAssetId: input.mediaAssetId ?? "",
      category: input.category ?? "document",
      downloadCount: 0,
      isFeatured: false,
    })
    .returning();
  return toPublicFile(row);
}
