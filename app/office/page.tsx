import type { Metadata } from "next";
import OfficeShell from "@/features/office/layout/OfficeShell";

export const metadata: Metadata = {
  title: "Helvetecha Office",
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

export default function OfficeDashboardPage() {
  return <OfficeShell />;
}
