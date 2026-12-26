import { requireOwnerSession } from '@/lib/serverV7';
import { NextResponse } from 'next/server';
import { getBootstrapData } from "@/lib/data";

export const dynamic = "force-dynamic";

export async function GET() {
  const __rbacGuard = await requireOwnerSession();
  if (__rbacGuard instanceof NextResponse) return __rbacGuard;

  try {
    const data = await getBootstrapData();
    return Response.json(data);
  } catch (error) {
    console.error("bootstrap failed", error);
    return Response.json({ error: "bootstrap failed" }, { status: 500 });
  }
}
