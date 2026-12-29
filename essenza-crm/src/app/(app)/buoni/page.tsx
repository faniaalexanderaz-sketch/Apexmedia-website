import type { Metadata } from "next";
import { VouchersView } from "@/components/vouchers/VouchersView";
import { activeLoyaltyCards, getTemplates, listVouchers, openPackages } from "@/lib/server/queries";
import { isoDay } from "@/lib/server/dates";
import { requirePageUser } from "@/lib/server/session";

export const metadata: Metadata = { title: "礼品卡与积分 · Buoni e fedeltà" };

export default async function VouchersPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await requirePageUser();
  const sp = await searchParams;
  const tab = sp.tab === "fedelta" || sp.tab === "pacchetti" ? sp.tab : "buoni";
  const [vouchers, cards, pkgs, templates] = await Promise.all([listVouchers(), activeLoyaltyCards(), openPackages(), getTemplates()]);
  return (
    <VouchersView
      tab={tab}
      today={isoDay(new Date())}
      vouchers={vouchers.map((v) => ({ ...v, redeemedAt: v.redeemedAt ? v.redeemedAt.toISOString() : null }))}
      cards={cards.map((c) => ({ ...c, startedAt: c.startedAt.toISOString(), reward7RedeemedAt: c.reward7RedeemedAt ? c.reward7RedeemedAt.toISOString() : null }))}
      packages={pkgs}
      template={(() => {
        const t = templates.find((x) => x.key === "buono_scadenza");
        return t ? { key: t.key, bodyIt: t.bodyIt, bodyZh: t.bodyZh, labelZh: t.labelZh, labelIt: t.labelIt, isPromo: t.isPromo } : null;
      })()}
      initialQuery={sp.q ?? ""}
    />
  );
}
