"use client";
import { Info } from "lucide-react";
import { SectionTitle } from "@/components/common/Bits";
import { Bi, T } from "@/components/i18n/T";
import { useLang } from "@/components/i18n/LangProvider";
import { fmtMoney } from "@/lib/format";
import type { treatwellHistory } from "@/lib/server/queries";

type Rows = Awaited<ReturnType<typeof treatwellHistory>>;

const slug = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** Report mensili di Treatwell (solo le prenotazioni arrivate da lì, prima del gestionale). */
export function TreatwellHistory({ rows }: { rows: Rows }) {
  const { mode, zh, it } = useLang();
  if (!rows.length) return null;
  const total = rows.reduce((s, r) => s + r.totalCents, 0);
  const monthName = (m: string, lang: "zh" | "it") =>
    lang === "it" ? new Intl.DateTimeFormat("it-IT", { month: "long", year: "numeric" }).format(new Date(`${m}-15T12:00:00`)) : `${m.slice(0, 4)}年${Number(m.slice(5))}月`;
  const svcName = (name: string) => {
    const k = `treatwell.svc.${slug(name)}`;
    const z = zh(k);
    return z === k ? <Bi zh={name} it={name} variant="inline" /> : <Bi zh={z} it={it(k)} variant="inline" />;
  };
  const money = (c: number) => fmtMoney(c, mode, { decimals: false });

  return (
    <section aria-labelledby="st-tw">
      <SectionTitle k="treatwell.title" id="st-tw" />
      <p className="mb-4 flex gap-3 rounded-lg border border-line bg-brass-soft/60 px-4 py-3 text-[14px] leading-relaxed">
        <Info size={18} strokeWidth={1.6} className="mt-0.5 shrink-0 text-brass-ink" aria-hidden="true" />
        <T k="treatwell.note" />
      </p>
      <ul className="divide-y divide-line rounded-lg border border-line bg-surface">
        {rows.map((r) => {
          const channels = [
            { k: "treatwell.marketplace", c: r.marketplaceCents },
            { k: "treatwell.widget", c: r.widgetCents },
            { k: "treatwell.direct", c: r.directCents },
          ].filter((x) => x.c > 0);
          return (
            <li key={r.month} className="px-4 py-3">
              <div className="flex items-baseline justify-between gap-3">
                <span className="text-[15px] font-medium capitalize"><Bi zh={monthName(r.month, "zh")} it={monthName(r.month, "it")} variant="inline" /></span>
                <span className="num text-[17px] font-semibold">{money(r.totalCents)}</span>
              </div>
              {channels.length ? (
                <p className="mt-1 flex flex-wrap gap-x-4 gap-y-0.5 text-[12.5px] text-ink-2">
                  {channels.map((x) => (
                    <span key={x.k}><T k={x.k} variant="compact" /> <span className="num">{money(x.c)}</span></span>
                  ))}
                </p>
              ) : null}
              {r.services.length ? (
                <details className="mt-1.5">
                  <summary className="inline-flex min-h-9 cursor-pointer items-center rounded-full px-3 text-[13px] font-medium text-pine-ink hover:bg-pine-soft"><T k="treatwell.services" variant="compact" /></summary>
                  <ul className="mt-1 space-y-1.5 pl-3">
                    {r.services.map((s) => (
                      <li key={s.name} className="grid grid-cols-[minmax(0,1fr)_auto_auto] items-baseline gap-3 text-[14px]">
                        <span className="min-w-0">{svcName(s.name)}</span>
                        <span className="num text-[12.5px] text-it"><T k="treatwell.count" v={{ n: s.n }} variant="compact" /></span>
                        <span className="num w-16 text-right">{money(s.cents)}</span>
                      </li>
                    ))}
                  </ul>
                </details>
              ) : null}
            </li>
          );
        })}
        <li className="flex items-baseline justify-between gap-3 bg-sunk/50 px-4 py-3">
          <span className="text-[14px] text-ink-2"><T k="treatwell.total" v={{ n: rows.length }} variant="compact" /></span>
          <span className="num text-[17px] font-semibold">{money(total)}</span>
        </li>
      </ul>
    </section>
  );
}
