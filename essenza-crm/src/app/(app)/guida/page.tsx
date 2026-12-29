import type { Metadata } from "next";
import { GuideView } from "@/components/guide/GuideView";
import { requirePageUser } from "@/lib/server/session";

export const metadata: Metadata = { title: "使用指南 · Guida" };

export default async function GuidePage() {
  const user = await requirePageUser();
  return <GuideView manager={user.role !== "operatrice"} />;
}
