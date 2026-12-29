"use client";
import { BarChart3, BookOpen, Cake, CalendarDays, CalendarPlus, FileSpreadsheet, Gift, House, Layers, MessageCircle, Plus, Search, Settings, ShieldCheck, Stamp, UserRound, type LucideIcon } from "lucide-react";
import { useLang } from "@/components/i18n/LangProvider";
import { Bi, T } from "@/components/i18n/T";
import { GUIDE, type GuideSection, type Pill } from "@/content/guida";

const ICONS: Record<GuideSection["icon"], LucideIcon> = {
  start: BookOpen,
  home: House,
  plus: Plus,
  search: Search,
  client: UserRound,
  visit: CalendarPlus,
  loyalty: Stamp,
  voucher: Gift,
  package: Layers,
  birthday: Cake,
  whatsapp: MessageCircle,
  calendar: CalendarDays,
  stats: BarChart3,
  import: FileSpreadsheet,
  settings: Settings,
  privacy: ShieldCheck,
};

const PILL_TONE: Record<NonNullable<Pill["tone"]>, string> = {
  pine: "on-pine border-pine bg-pine text-on-pine",
  line: "border-line-strong bg-surface text-ink",
  wa: "border-ok/30 bg-ok-soft text-ok",
  brass: "border-brass bg-brass-soft text-brass-ink",
};

export function GuideView({ manager }: { manager: boolean }) {
  const { tb } = useLang();
  const sections = GUIDE.filter((s) => !s.managers || manager);
  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-[26px] font-semibold tracking-tight"><T k="guide.title" /></h1>
        <p className="mt-1 max-w-2xl text-[14.5px] text-ink-2"><T k="guide.subtitle" /></p>
      </header>

      <nav aria-label={tb("guide.contents")}>
        <h2 className="eyebrow mb-3"><T k="guide.contents" variant="inline" /></h2>
        <ul className="flex flex-wrap gap-2">
          {sections.map((s, i) => {
            const Icon = ICONS[s.icon];
            return (
              <li key={s.id}>
                <a href={`#${s.id}`} className="inline-flex min-h-10 items-center gap-2 rounded-full border border-line-strong bg-surface py-1 pl-1.5 pr-4 text-[14px] transition-colors hover:border-ink-2">
                  <span className="num inline-flex size-7 items-center justify-center rounded-full bg-pine-soft text-[12px] font-semibold text-pine-ink" aria-hidden="true">{i + 1}</span>
                  <Icon size={15} strokeWidth={1.6} aria-hidden="true" className="text-ink-2" />
                  <Bi zh={s.zh} it={s.it} variant="compact" />
                </a>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="grid gap-5 xl:grid-cols-2">
        {sections.map((s, i) => {
          const Icon = ICONS[s.icon];
          return (
            <section key={s.id} id={s.id} aria-labelledby={`g-${s.id}`} className="scroll-mt-24 rounded-3xl border border-line bg-surface p-5 md:p-6">
              <div className="flex items-start gap-3.5">
                <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-full bg-pine text-on-pine" aria-hidden="true">
                  <Icon size={22} strokeWidth={1.6} />
                </span>
                <div className="min-w-0">
                  <p className="num text-[12px] font-medium text-brass-ink">{String(i + 1).padStart(2, "0")}</p>
                  <h2 id={`g-${s.id}`} className="text-[19px] font-semibold leading-snug tracking-tight">
                    <Bi zh={s.zh} it={s.it} />
                  </h2>
                </div>
              </div>
              <p className="mt-3 text-[14.5px] leading-relaxed text-ink-2">
                <Bi zh={s.introZh} it={s.introIt} />
              </p>
              <ol className="mt-4 space-y-3.5">
                {s.steps.map((st, j) => (
                  <li key={j} className="flex gap-3">
                    <span className="num mt-0.5 inline-flex size-7 shrink-0 items-center justify-center rounded-full border border-line-strong text-[13px] font-semibold text-ink-2" aria-hidden="true">{j + 1}</span>
                    <div className="min-w-0 flex-1 text-[15px] leading-relaxed">
                      <Bi zh={st.zh} it={st.it} />
                      {st.pill ? (
                        <div className="mt-2 flex items-center gap-2 text-[12px] text-it">
                          <T k="guide.looksLike" variant="compact" />
                          <span className={`inline-flex min-h-9 items-center rounded-full border px-4 text-[13.5px] font-medium ${PILL_TONE[st.pill.tone ?? "line"]}`}>
                            <Bi zh={st.pill.zh} it={st.pill.it} variant="inline" />
                          </span>
                        </div>
                      ) : null}
                    </div>
                  </li>
                ))}
              </ol>
            </section>
          );
        })}
      </div>

      <p className="rounded-2xl bg-pine-soft px-5 py-4 text-[14.5px] text-pine-ink"><T k="guide.help" /></p>
    </div>
  );
}
