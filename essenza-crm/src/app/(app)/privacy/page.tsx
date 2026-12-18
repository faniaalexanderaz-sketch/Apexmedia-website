import type { Metadata } from "next";
import { PrivacyView } from "@/components/settings/PrivacyView";
import { requirePageUser } from "@/lib/server/session";

export const metadata: Metadata = { title: "隐私说明 · Privacy" };

export default async function PrivacyPage() {
  await requirePageUser();
  return <PrivacyView />;
}
