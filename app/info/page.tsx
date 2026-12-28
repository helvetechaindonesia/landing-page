import { redirect } from "next/navigation";

export default function LegacyInfoRedirect() {
  redirect("/about");
}
