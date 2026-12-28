import AboutSheet from "@/features/landing/components/AboutSheet";
import PublicPageShell from "@/features/legal/components/PublicPageShell";

export default function AboutPage() {
  return (
    <PublicPageShell maxWidthClass="max-w-6xl">
      <AboutSheet />
    </PublicPageShell>
  );
}
