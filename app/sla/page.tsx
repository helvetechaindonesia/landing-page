import PublicPageShell from "@/features/legal/components/PublicPageShell";
import SlaPolicyView from "@/features/legal/components/SlaPolicyView";
import { getCachedPublicSiteCMS } from "@/services/cms-cache.service";

export const revalidate = 3600;

export default async function SlaPage() {
  const cms = await getCachedPublicSiteCMS();
  return (
    <PublicPageShell>
      <SlaPolicyView initialCms={cms} />
    </PublicPageShell>
  );
}
