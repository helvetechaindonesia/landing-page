import OfficeLoginView from "@/features/office/auth/OfficeLoginView";

export default async function OfficeLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string }>;
}) {
  const { notice } = await searchParams;
  return <OfficeLoginView initialNotice={notice} />;
}
