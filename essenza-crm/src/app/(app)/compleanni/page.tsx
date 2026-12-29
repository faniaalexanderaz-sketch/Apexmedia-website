import type { Metadata } from "next";
import { BirthdaysView } from "@/components/birthdays/BirthdaysView";
import { birthdaysForYear, clientsWithoutBirthday, getTemplates } from "@/lib/server/queries";
import { romeToday } from "@/lib/server/dates";
import { requirePageUser } from "@/lib/server/session";

export const metadata: Metadata = { title: "生日与礼物 · Compleanni e regali" };

export default async function BirthdaysPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await requirePageUser();
  const sp = await searchParams;
  const today = romeToday();
  const [rows, missing, templates] = await Promise.all([birthdaysForYear(today.y), clientsWithoutBirthday(), getTemplates()]);
  const t = templates.find((x) => x.key === "compleanno");
  const m = Number(sp.mese);
  return (
    <BirthdaysView
      rows={rows}
      missing={missing}
      today={today}
      initialMonth={Number.isInteger(m) && m >= 1 && m <= 12 ? m : 0}
      template={t ? { key: t.key, bodyIt: t.bodyIt, bodyZh: t.bodyZh, labelZh: t.labelZh, labelIt: t.labelIt, isPromo: t.isPromo } : null}
    />
  );
}
