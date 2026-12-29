import type { Metadata } from "next";
import OfficeLoginView from "@/features/office/auth/OfficeLoginView";

export const metadata: Metadata = {
  title: "Masuk — Helvetecha Office",
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
      noimageindex: true,
    },
  },
};

export default async function OfficeLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string }>;
}) {
  const { notice } = await searchParams;
  return <OfficeLoginView initialNotice={notice} />;
}
