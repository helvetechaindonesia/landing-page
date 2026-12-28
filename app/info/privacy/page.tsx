import { redirect } from "next/navigation";

export default function LegacyInfoPrivacyRedirect() {
  redirect("/privacy");
}
