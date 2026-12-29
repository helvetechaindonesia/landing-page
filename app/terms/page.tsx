import PublicPageShell from "@/features/legal/components/PublicPageShell";
import TermsOfServiceView from "@/features/legal/components/TermsOfServiceView";
import { getCachedPublicSiteCMS } from "@/services/cms-cache.service";

export const revalidate = 3600;

export default async function TermsPage() {
  const cms = await getCachedPublicSiteCMS();
  return (
    <PublicPageShell>
      <TermsOfServiceView initialCms={cms} />
    </PublicPageShell>
  );
}
