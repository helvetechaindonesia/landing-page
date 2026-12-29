import AboutSheet from "@/features/landing/components/AboutSheet";
import PublicPageShell from "@/features/legal/components/PublicPageShell";
import { getCachedPublicSiteCMS } from "@/services/cms-cache.service";

export const revalidate = 3600;

export default async function AboutPage() {
  const cms = await getCachedPublicSiteCMS();
  return (
    <PublicPageShell maxWidthClass="max-w-6xl">
      <AboutSheet initialCms={cms} />
    </PublicPageShell>
  );
}
