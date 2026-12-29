import PrivacyPolicyView from "@/features/legal/components/PrivacyPolicyView";
import PublicPageShell from "@/features/legal/components/PublicPageShell";
import { getCachedPublicSiteCMS } from "@/services/cms-cache.service";

export const revalidate = 3600;

export default async function PrivacyPage() {
  const cms = await getCachedPublicSiteCMS();
  return (
    <PublicPageShell>
      <PrivacyPolicyView initialCms={cms} />
    </PublicPageShell>
  );
}
