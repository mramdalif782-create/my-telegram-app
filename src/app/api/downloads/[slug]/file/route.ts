import {
  bumpDownloadCount,
  getPublicFileBySlug,
  getUploadBytes,
} from "@/lib/downloads";

export const dynamic = "force-dynamic";

function safeName(name: string) {
  return name.replace(/["\\\r\n]/g, "") || "download";
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  const file = await getPublicFileBySlug(slug);
  if (!file) {
    return new Response("File not found", { status: 404 });
  }

  const disposition = `attachment; filename="${safeName(file.fileName)}"`;

  // 1. Serve bytes stored in the database (uploads table).
  const stored = await getUploadBytes(file.uploadId);
  if (stored) {
    await bumpDownloadCount(file.id);
    return new Response(new Uint8Array(stored.buffer), {
      headers: {
        "Content-Type": file.mimeType || stored.mimeType,
        "Content-Length": String(stored.buffer.byteLength),
        "Content-Disposition": disposition,
        "Cache-Control": "no-store",
      },
    });
  }

  // 2. Otherwise proxy the linked remote asset so the download still works.
  const target = file.url || file.thumbUrl;
  if (target) {
    try {
      const upstream = await fetch(target);
      if (upstream.ok) {
        await bumpDownloadCount(file.id);
        const buffer = await upstream.arrayBuffer();
        return new Response(new Uint8Array(buffer), {
          headers: {
            "Content-Type":
              upstream.headers.get("content-type") ?? file.mimeType,
            "Content-Length": String(buffer.byteLength),
            "Content-Disposition": disposition,
            "Cache-Control": "no-store",
          },
        });
      }
    } catch {
      /* fall through to redirect */
    }
    await bumpDownloadCount(file.id);
    return Response.redirect(target, 302);
  }

  // 3. No bytes available — return a readable placeholder so links never 404.
  const body = `${file.title}\n\n${file.description}\n\nThis demo file has no stored bytes.`;
  await bumpDownloadCount(file.id);
  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Content-Disposition": disposition,
      "Cache-Control": "no-store",
    },
  });
}

export async function HEAD(
  request: Request,
  context: { params: Promise<{ slug: string }> },
) {
  const response = await GET(request, context);
  return new Response(null, {
    status: response.status,
    headers: response.headers,
  });
}
