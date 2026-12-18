import { AppShell } from "@/components/AppShell";
import { getBootstrapData } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const data = await getBootstrapData();
  return <AppShell initialData={data} />;
}
