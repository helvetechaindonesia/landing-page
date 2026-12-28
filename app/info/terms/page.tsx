import { redirect } from "next/navigation";

export default function LegacyInfoTermsRedirect() {
  redirect("/terms");
}
