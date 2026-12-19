import {
  getPublicFileBySlug,
  getRelatedFiles,
} from "@/lib/downloads";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  const file = await getPublicFileBySlug(slug);
  if (!file) {
    return Response.json({ error: "not found" }, { status: 404 });
  }
  const related = await getRelatedFiles(file, 4);
  return Response.json({ file, related });
}
