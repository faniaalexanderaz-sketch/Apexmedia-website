"use client";
import { motion, useReducedMotion } from "framer-motion";
import { BookOpen, CalendarPlus, Gift, UserPlus } from "lucide-react";
import Link from "next/link";
import { useLang } from "@/components/i18n/LangProvider";
import { Bi, T } from "@/components/i18n/T";
import { AnimatedNumber, Delta, Empty, SectionTitle, StatusBadge } from "@/components/common/Bits";
import { CallButton, TemplatePreview, WaButton } from "@/components/common/Contact";
import type { TemplateLite } from "@/components/common/templates";
import { useApp } from "@/components/shell/AppContext";
import { SearchBox } from "@/components/shell/SearchPalette";
import { Button } from "@/components/ui/Button";
import { daysBetween, fmtDate, fmtDayMonth, fmtMoney, fmtTime } from "@/lib/format";
import type { homeData } from "@/lib/server/queries";
import { displayVoucherCode } from "@/lib/voucher-code";
import { itDate } from "@/lib/whatsapp";

type Data = Awaited<ReturnType<typeof homeData>>;

const list = {
  hidden: {},
  show: { transition: { staggerChildren: 0.025 } },
};
const item = {
  hidden: { opacity: 0, y: 4 },
  show: { opacity: 1, y: 0, transition: { duration: 0.18 } },
};

export function HomeView({ data, templates, recontactDays }: { data: Data; templates: TemplateLite[]; recontactDays: number }) {
  const { openNewClient, openVisit, canSeeMoney, ref } = useApp();
  const { mode, tb } = useLang();
  const reduce = useReducedMotion();
  const tpl = (k: string) => templates.find((t) => t.key === k) ?? null;
  const centro = ref.centerName;
  const now = new Date();

  const kpis = [
    { k: "home.kpi.visits", v: data.kpi.visits, fmt: (n: number) => String(n) },
    { k: "home.kpi.newClients", v: data.kpi.newClients, fmt: (n: number) => String(n) },
    ...(canSeeMoney ? [{ k: "home.kpi.revenue", v: data.kpi.revenue, fmt: (n: number) => fmtMoney(n, mode, { decimals: false }) }] : []),
    { k: "home.kpi.returning", v: data.kpi.returning, fmt: (n: number) => `${n}%`, pt: true },
  ];

  const MotionUl = reduce ? "ul" : motion.ul;
  const motionProps = reduce ? {} : { variants: list, initial: "hidden", animate: "show" };
  const MotionLi = reduce ? "li" : motion.li;
  const liProps = reduce ? {} : { variants: item };

  return (
    <div className="space-y-8">
      {/* Ricerca grande, sempre visibile */}
      <div>
        <h1 className="sr-only">{tb("nav.home")}</h1>
        <SearchBox inline />
        <div className="mt-3 grid grid-cols-2 gap-3">
          <Button variant="secondary" size="lg" onClick={() => openNewClient()} icon={<UserPlus size={20} strokeWidth={1.5} />} className="justify-start">
            <T k="clients.new" className="items-start" />
            <kbd className="num ml-auto hidden text-[12px] font-normal text-it md:inline">⌘N</kbd>
          </Button>
          <Button variant="primary" size="lg" onClick={() => openVisit()} icon={<CalendarPlus size={20} strokeWidth={1.5} />} className="justify-start">
            <T k="visits.register" className="items-start" />
            <kbd className="num ml-auto hidden text-[12px] font-normal opacity-70 md:inline">⌘R</kbd>
          </Button>
        </div>
        <Link href="/guida" className="mt-3 inline-flex min-h-10 items-center gap-2 rounded-full border border-line bg-surface py-1 pl-1.5 pr-4 text-[13.5px] text-ink-2 transition-colors hover:border-line-strong hover:text-ink">
          <span className="inline-flex size-7 items-center justify-center rounded-full bg-brass-soft text-brass-ink" aria-hidden="true"><BookOpen size={15} strokeWidth={1.6} /></span>
          <T k="home.guideHint" variant="inline" />
        </Link>
      </div>

      {/* Numeri del mese */}
      <section aria-labelledby="kpi-title">
        <div className="mb-3 flex items-baseline justify-between gap-3">
          <h2 id="kpi-title" className="eyebrow"><T k="home.kpi.title" variant="inline" /></h2>
          <span className="text-[12px] text-it"><T k="home.kpi.vsPrev" variant="compact" /></span>
        </div>
        <dl className={`grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-line bg-line ${kpis.length === 4 ? "md:grid-cols-4" : "md:grid-cols-3"}`}>
          {kpis.map((x, i) => (
            <div key={x.k} className={`bg-surface px-4 py-4 ${kpis.length % 2 === 1 && i === kpis.length - 1 ? "col-span-2 md:col-span-1" : ""}`}>
              <dt className="text-[13px] text-ink-2"><T k={x.k} /></dt>
              <dd className="mt-2 flex flex-wrap items-baseline gap-x-2">
                <span className="text-[28px] font-semibold leading-none tracking-tight">
                  <AnimatedNumber value={x.v[0]} format={x.fmt} />
                </span>
                <Delta now={x.v[0]} prev={x.v[1]} unit={"pt" in x && x.pt ? "pt" : "%"} />
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <div className="grid gap-8 lg:grid-cols-[1.35fr_1fr]">
        {/* Da ricontattare */}
        <section aria-labelledby="recontact">
          <SectionTitle id="recontact" k="home.recontact.title" count={data.recontact.length}>
            <span className="text-[12px] text-it"><T k="home.recontact.subtitle" v={{ days: recontactDays }} variant="compact" /></span>
          </SectionTitle>
          {tpl("richiamo") ? <TemplatePreview template={tpl("richiamo")!} vars={{ nome: "Giulia", centro }} /> : null}
          {data.recontact.length ? (
            <MotionUl className="divide-y divide-line" {...motionProps}>
              {data.recontact.map((c) => (
                <MotionLi key={c.id} className="flex items-center gap-3 py-2.5" {...liProps}>
                  <Link href={`/clienti/${c.id}`} className="min-w-0 flex-1 rounded-sm">
                    <span className="block truncate font-medium">{c.firstName} {c.lastName}</span>
                    <span className="num block truncate text-[13px] text-ink-2">
                      <T k="home.recontact.daysAgo" v={{ n: daysBetween(new Date(c.lastVisit), now) }} variant="compact" />
                      {canSeeMoney ? <> · {fmtMoney(c.totalCents, mode, { decimals: false })}</> : null} · <T k="clients.visitsN" v={{ n: c.visitCount }} variant="compact" />
                    </span>
                  </Link>
                  <CallButton phone={c.phoneE164} />
                  <WaButton phone={c.phoneE164} template={tpl("richiamo")} vars={{ nome: c.firstName, centro }} marketingConsent={c.marketingConsent} />
                </MotionLi>
              ))}
            </MotionUl>
          ) : (
            <Empty k="home.recontact.empty" />
          )}
        </section>

        <div className="space-y-8">
          {/* Compleanni */}
          <section aria-labelledby="birthdays">
            <SectionTitle id="birthdays" k="home.birthdays.title" count={data.birthdays.length}>
              <Link href="/compleanni" className="inline-flex min-h-9 items-center rounded-full px-3 text-[13px] font-medium text-pine-ink hover:bg-pine-soft">
                <T k="home.birthdays.all" variant="compact" />
              </Link>
            </SectionTitle>
            {data.birthdays.length ? (
              <ul className="divide-y divide-line">
                {data.birthdays.map((c) => {
                  const today = c.mmdd === (now.getMonth() + 1) * 100 + now.getDate();
                  return (
                    <li key={c.id} className="flex items-center gap-3 py-2.5">
                      <Link href={`/clienti/${c.id}`} className="min-w-0 flex-1">
                        <span className="block truncate font-medium">{c.firstName} {c.lastName}</span>
                        <span className={`num block text-[13px] ${today ? "font-medium text-brass-ink" : "text-ink-2"}`}>
                          {today ? <T k="home.birthdays.today" variant="compact" /> : fmtDayMonth(c.birthDate, mode)}
                          {c.giftStatus ? (
                            <span className={`ml-2 inline-flex items-center gap-1 rounded-full px-2 py-px text-[11.5px] font-medium ${c.giftStatus === "consegnato" ? "bg-ok-soft text-ok" : c.giftStatus === "pronto" ? "bg-brass-soft text-brass-ink" : "bg-warn-soft text-warn"}`}>
                              <Gift size={11} strokeWidth={1.8} aria-hidden="true" />
                              <T k={`gift.status.${c.giftStatus}`} variant="compact" />
                            </span>
                          ) : null}
                        </span>
                      </Link>
                      <WaButton phone={c.phoneE164} template={tpl("compleanno")} vars={{ nome: c.firstName, centro }} marketingConsent={c.marketingConsent} />
                    </li>
                  );
                })}
              </ul>
            ) : (
              <Empty k="home.birthdays.empty" />
            )}
          </section>

          {/* Buoni in scadenza */}
          <section aria-labelledby="expiring">
            <SectionTitle id="expiring" k="home.expiring.title" count={data.expiring.length}>
              <Link href="/buoni" className="text-[13px] text-ink-2 underline-offset-2 hover:text-ink hover:underline"><T k="common.seeAll" variant="compact" /></Link>
            </SectionTitle>
            {data.expiring.length ? (
              <ul className="divide-y divide-line">
                {data.expiring.map((v) => (
                  <li key={v.id} className="flex items-center gap-3 py-2.5">
                    <Link href={`/buoni?q=${v.code}`} className="min-w-0 flex-1">
                      <span className="num block font-medium tracking-wider">{displayVoucherCode(v.code)}</span>
                      <span className="block truncate text-[13px] text-ink-2">
                        {v.beneficiaryName ?? (v.contact ? `${v.contact.firstName} ${v.contact.lastName}` : "")} · <span className="num text-warn">{fmtDate(v.expiresAt, mode)}</span>
                      </span>
                    </Link>
                    {v.contact ? <WaButton phone={v.contact.phoneE164} template={tpl("buono_scadenza")} vars={{ nome: v.contact.firstName, codice: v.code, data: itDate(v.expiresAt!), centro }} /> : null}
                  </li>
                ))}
              </ul>
            ) : (
              <Empty k="home.expiring.empty" />
            )}
          </section>
        </div>
      </div>

      {/* Ultime visite */}
      <section aria-labelledby="latest">
        <SectionTitle id="latest" k="home.latest.title">
          <Link href="/visite" className="text-[13px] text-ink-2 underline-offset-2 hover:text-ink hover:underline"><T k="common.seeAll" variant="compact" /></Link>
        </SectionTitle>
        {data.latest.length ? (
          <ul className="divide-y divide-line">
            {data.latest.map((v) => {
              const t = ref.treatments.find((x) => x.id === v.treatmentId);
              return (
                <li key={v.id} className="grid grid-cols-[auto_1fr_auto] items-center gap-x-4 py-2.5 md:grid-cols-[150px_1.2fr_1.5fr_auto]">
                  <span className="num text-[13px] text-ink-2">{fmtDate(v.dateTime, mode)} <span className="text-it">{fmtTime(v.dateTime)}</span></span>
                  <Link href={`/clienti/${v.clientId}`} className="min-w-0 truncate font-medium hover:underline">{v.firstName} {v.lastName}</Link>
                  <span className="hidden min-w-0 truncate text-[14px] text-ink-2 md:block">{t ? <Bi zh={t.nameZh} it={t.nameIt} variant="inline" /> : "—"}</span>
                  <span className="flex items-center justify-end gap-2">
                    <StatusBadge status={v.status} />
                    {canSeeMoney && v.status === "completata" ? <span className="num text-[14px]">{fmtMoney(v.pricePaidCents, mode)}</span> : null}
                  </span>
                </li>
              );
            })}
          </ul>
        ) : (
          <Empty k="home.latest.empty">
            <Button variant="primary" onClick={() => openVisit()}><T k="visits.register" /></Button>
          </Empty>
        )}
      </section>
    </div>
  );
}
