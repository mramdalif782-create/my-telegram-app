import { getBootstrapData } from "@/lib/data";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const data = await getBootstrapData();
    return Response.json(data);
  } catch (error) {
    console.error("bootstrap failed", error);
    return Response.json({ error: "bootstrap failed" }, { status: 500 });
  }
}
