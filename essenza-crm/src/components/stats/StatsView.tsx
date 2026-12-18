"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { SectionTitle } from "@/components/common/Bits";
import { TreatmentName } from "@/components/common/TreatmentName";
import { useLang } from "@/components/i18n/LangProvider";
import { T } from "@/components/i18n/T";
import { Button } from "@/components/ui/Button";
import { controlClass } from "@/components/ui/Field";
import { addMonthsIso } from "@/lib/calendar";
import { fmtDate, fmtMoney, fmtNumber } from "@/lib/format";
import type { statsData } from "@/lib/server/queries";

export type Period = "mese" | "mese-scorso" | "3mesi" | "anno" | "12mesi" | "custom";
type Data = Awaited<ReturnType<typeof statsData>>;

export function StatsView({ data, period, from, to, today }: { data: Data; period: Period; from: string; to: string; today: string }) {
  const { mode, tb } = useLang();
  const router = useRouter();
  const pathname = usePathname();
  const [da, setDa] = useState(from);
  const [a, setA] = useState(to);
  const newClients = data.bySource.reduce((s, r) => s + r.n, 0);

  const kpis = [
    { k: "stats.revenue", v: fmtMoney(data.totals.cents, mode, { decimals: false }) },
    { k: "stats.visits", v: fmtNumber(data.totals.visits, mode) },
    { k: "stats.avgTicket", v: fmtMoney(data.totals.avgCents, mode) },
    { k: "stats.uniqueClients", v: fmtNumber(data.totals.clients, mode) },
    { k: "stats.newClients", v: fmtNumber(newClients, mode) },
    { k: "stats.noShowRate", v: `${data.noShow.pct}%`, sub: data.noShow.total ? tb("stats.noShowOf", { n: data.noShow.count, total: data.noShow.total }) : undefined },
    { k: "stats.returnRate", v: data.retention.total ? `${data.retention.pct}%` : "—", sub: data.retention.total ? tb("stats.returnOf", { n: data.retention.returned, total: data.retention.total }) : tb("stats.returnTooEarly") },
  ];

  return (
    <div className="space-y-8">
      <header className="space-y-4">
        <h1 className="text-[26px] font-semibold tracking-tight"><T k="nav.stats" /></h1>
        <div className="flex flex-wrap items-center gap-2">
          <div role="radiogroup" aria-label={tb("stats.period")} className="flex flex-wrap gap-1">
            {(["mese", "mese-scorso", "3mesi", "anno", "12mesi"] as const).map((p) => (
              <button key={p} type="button" role="radio" aria-checked={period === p} onClick={() => router.push(p === "mese" ? pathname : `${pathname}?periodo=${p}`)} className={`min-h-10 rounded-full border px-4 text-[13.5px] ${period === p ? "border-pine bg-pine-soft text-pine-ink" : "border-line text-ink-2 hover:border-ink-2"}`}>
                <T k={`stats.p.${p}`} variant="compact" />
              </button>
            ))}
          </div>
          <form
            className="flex flex-wrap items-center gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              if (da && a && da <= a) router.push(`${pathname}?periodo=custom&da=${da}&a=${a}`);
            }}
          >
            <label className="sr-only" htmlFor="st-da">{tb("stats.from")}</label>
            <input id="st-da" type="date" value={da} max={today} onChange={(e) => setDa(e.target.value)} className={`${controlClass} min-h-10 !w-[11rem] py-1.5`} />
            <span aria-hidden="true" className="text-it">–</span>
            <label className="sr-only" htmlFor="st-a">{tb("stats.to")}</label>
            <input id="st-a" type="date" value={a} max={today} onChange={(e) => setA(e.target.value)} className={`${controlClass} min-h-10 !w-[11rem] py-1.5`} />
            <Button type="submit" size="sm" variant={period === "custom" ? "primary" : "secondary"}><T k="stats.apply" variant="compact" /></Button>
          </form>
        </div>
        <p className="num text-[14px] text-ink-2">{fmtDate(from, mode)} – {fmtDate(to, mode)}</p>
      </header>

      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-line bg-line sm:grid-cols-4 lg:grid-cols-7">
        {kpis.map((x) => (
          <div key={x.k} className="bg-surface px-4 py-3.5">
            <dt className="text-[12.5px] text-ink-2"><T k={x.k} variant="compact" /></dt>
            <dd className="num mt-1.5 text-[22px] font-semibold leading-none tracking-tight">{x.v}</dd>
            {x.sub ? <dd className="mt-1.5 text-[12px] leading-snug text-it">{x.sub}</dd> : null}
          </div>
        ))}
      </dl>

      <section aria-labelledby="st-months">
        <SectionTitle k="stats.revenue12" id="st-months" />
        <RevenueChart rows={data.byMonth} today={today} />
      </section>

      <div className="grid gap-8 lg:grid-cols-2">
        <section aria-labelledby="st-tr">
          <SectionTitle k="stats.byTreatment" id="st-tr" />
          <Bars
            empty="stats.noData"
            rows={data.byTreatment.map((r) => ({ key: r.treatmentId ?? "x", label: <TreatmentName id={r.treatmentId} />, n: r.n, extra: fmtMoney(r.cents, mode, { decimals: false }) }))}
          />
        </section>
        <section aria-labelledby="st-src">
          <SectionTitle k="stats.bySource" id="st-src" />
          <Bars empty="stats.noNewClients" rows={data.bySource.map((r) => ({ key: r.source, label: <T k={`enum.source.${r.source}`} variant="inline" />, n: r.n }))} tone="brass" />
        </section>
      </div>

      <section aria-labelledby="st-top">
        <SectionTitle k="stats.top" id="st-top" />
        {data.top.length === 0 ? (
          <p className="text-[14px] text-ink-2"><T k="stats.noData" /></p>
        ) : (
          <ol className="divide-y divide-line rounded-lg border border-line bg-surface">
            {data.top.map((c, i) => (
              <li key={c.id}>
                <Link href={`/clienti/${c.id}`} className="grid grid-cols-[2rem_1fr_auto_auto] items-baseline gap-3 px-4 py-2.5 hover:bg-sunk/50">
                  <span className="num text-[13px] text-it">{i + 1}</span>
                  <span className="truncate text-[15px]">{c.firstName} {c.lastName}</span>
                  <span className="num text-[13px] text-ink-2"><T k="clients.visitsN" v={{ n: c.n }} variant="compact" /></span>
                  <span className="num w-24 text-right text-[15px] font-medium">{fmtMoney(c.cents, mode, { decimals: false })}</span>
                </Link>
              </li>
            ))}
          </ol>
        )}
      </section>
    </div>
  );
}

/** Incasso degli ultimi 12 mesi: barre semplici in SVG, con tabella per i lettori di schermo. */
function RevenueChart({ rows, today }: { rows: { month: string; cents: number; visits: number }[]; today: string }) {
  const { mode, tb } = useLang();
  const current = today.slice(0, 7);
  const months = Array.from({ length: 12 }, (_, i) => addMonthsIso(`${current}-01`, i - 11).slice(0, 7));
  const data = months.map((m) => ({ m, ...(rows.find((r) => r.month === m) ?? { cents: 0, visits: 0 }) }));
  const max = Math.max(1, ...data.map((d) => d.cents));
  const label = (m: string) =>
    mode === "it" ? new Intl.DateTimeFormat("it-IT", { month: "short" }).format(new Date(`${m}-15T12:00:00`)) : `${Number(m.slice(5))}月`;
  const W = 720;
  const H = 220;
  const pad = { t: 24, b: 28, l: 4, r: 4 };
  const bw = (W - pad.l - pad.r) / 12;
  const [hover, setHover] = useState<number | null>(null);
  const shown = hover ?? 11;
  return (
    <div>
      <p className="mb-2 text-[14px] text-ink-2">
        <span className="num text-[18px] font-semibold text-ink">{fmtMoney(data[shown].cents, mode, { decimals: false })}</span>
        <span className="ml-2">{label(data[shown].m)} {data[shown].m.slice(0, 4)}</span>
        <span className="num ml-2 text-it">· {tb("clients.visitsN", { n: data[shown].visits })}</span>
      </p>
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={tb("stats.revenue12")} onMouseLeave={() => setHover(null)}>
        {[0.25, 0.5, 0.75, 1].map((f) => (
          <line key={f} x1={pad.l} x2={W - pad.r} y1={pad.t + (H - pad.t - pad.b) * (1 - f)} y2={pad.t + (H - pad.t - pad.b) * (1 - f)} stroke="var(--line)" strokeWidth="1" />
        ))}
        {data.map((d, i) => {
          const h = ((H - pad.t - pad.b) * d.cents) / max;
          const x = pad.l + i * bw + bw * 0.18;
          const w = bw * 0.64;
          const active = i === shown;
          return (
            <g key={d.m} onMouseEnter={() => setHover(i)} onFocus={() => setHover(i)} tabIndex={0} aria-label={`${label(d.m)}: ${fmtMoney(d.cents, mode, { decimals: false })}`}>
              <rect x={pad.l + i * bw} y={pad.t} width={bw} height={H - pad.t - pad.b} fill="transparent" />
              <rect x={x} y={H - pad.b - h} width={w} height={Math.max(h, d.cents ? 2 : 0)} rx="3" fill={d.m === current ? "var(--brass)" : "var(--pine)"} opacity={active ? 1 : 0.78} />
              <text x={x + w / 2} y={H - 8} textAnchor="middle" fontSize="12" fill={active ? "var(--ink)" : "var(--ink-2)"}>{label(d.m)}</text>
            </g>
          );
        })}
      </svg>
      <table className="sr-only">
        <tbody>
          {data.map((d) => (
            <tr key={d.m}><th>{d.m}</th><td>{fmtMoney(d.cents, mode)}</td><td>{d.visits}</td></tr>
          ))}
        </tbody>
      </table>
      <p className="mt-1 text-[12px] text-it"><T k="stats.currentMonthNote" variant="inline" /></p>
    </div>
  );
}

function Bars({ rows, empty, tone = "pine" }: { rows: { key: string; label: React.ReactNode; n: number; extra?: string }[]; empty: string; tone?: "pine" | "brass" }) {
  if (!rows.length) return <p className="text-[14px] text-ink-2"><T k={empty} /></p>;
  const max = Math.max(...rows.map((r) => r.n));
  return (
    <ul className="space-y-2.5">
      {rows.map((r) => (
        <li key={r.key} className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 gap-y-1">
          <span className="truncate text-[14px]">{r.label}</span>
          <span className="num text-[14px]">
            {r.n}
            {r.extra ? <span className="ml-2 text-[12.5px] text-it">{r.extra}</span> : null}
          </span>
          <span className="col-span-2 block h-2 rounded-full bg-sunk" aria-hidden="true">
            <span className={`block h-full rounded-full ${tone === "pine" ? "bg-pine" : "bg-brass"}`} style={{ width: `${(r.n / max) * 100}%` }} />
          </span>
        </li>
      ))}
    </ul>
  );
}
