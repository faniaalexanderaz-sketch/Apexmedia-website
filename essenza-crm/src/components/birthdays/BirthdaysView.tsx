"use client";
import { Cake, Check, Gift, Plus } from "lucide-react";
import Link from "next/link";
import { useMemo, useState, useTransition } from "react";
import { CallButton, WaButton } from "@/components/common/Contact";
import type { TemplateLite } from "@/components/common/templates";
import { useLang } from "@/components/i18n/LangProvider";
import { T } from "@/components/i18n/T";
import { useApp } from "@/components/shell/AppContext";
import { Button } from "@/components/ui/Button";
import { controlClass } from "@/components/ui/Field";
import { useToast } from "@/components/ui/Toast";
import { setGift } from "@/lib/actions/birthdays";
import { GIFT_STATUSES, type GiftStatus } from "@/lib/enums";
import { fmtDate } from "@/lib/format";
import type { BirthdayRow } from "@/lib/server/queries";
import { AddBirthdaySheet } from "./AddBirthdaySheet";

type Today = { y: number; m: number; d: number };
type Gift = { status: GiftStatus | null; note: string };

const DAY = 86_400_000;
const utc = (y: number, m: number, d: number) => Date.UTC(y, m - 1, d);

/** Il compleanno "di riferimento": quest'anno se non è ancora passato (o se è passato da poco), altrimenti l'anno dopo. */
function occurrence(mmdd: number, year: number) {
  const m = Math.floor(mmdd / 100);
  const d = mmdd % 100;
  // 29 febbraio negli anni normali: si festeggia il 28
  const day = m === 2 && d === 29 && new Date(Date.UTC(year, 1, 29)).getUTCMonth() !== 1 ? 28 : d;
  return { y: year, m, d: day, t: utc(year, m, day) };
}

export function BirthdaysView({ rows, missing, today, initialMonth, template }: { rows: BirthdayRow[]; missing: number; today: Today; initialMonth: number; template: TemplateLite | null }) {
  const { tb, mode } = useLang();
  const { ref } = useApp();
  const [view, setView] = useState(initialMonth); // 0 = prossimi giorni, 1-12 = mese
  const [adding, setAdding] = useState(false);
  const [gifts, setGifts] = useState<Record<string, Gift>>({});
  const todayT = utc(today.y, today.m, today.d);
  const todayMmdd = today.m * 100 + today.d;

  // mesi a partire da questo
  const months = Array.from({ length: 12 }, (_, i) => ((today.m - 1 + i) % 12) + 1);

  const list = useMemo(() => {
    const out: { row: BirthdayRow; year: number; t: number; days: number }[] = [];
    for (const r of rows) {
      const month = Math.floor(r.mmdd / 100);
      let year: number;
      if (view === 0) {
        // da 7 giorni fa (solo quest'anno) a 30 giorni da oggi
        year = r.mmdd >= todayMmdd ? today.y : today.y + 1;
        const o = occurrence(r.mmdd, today.y);
        if (r.mmdd < todayMmdd && todayT - o.t <= 7 * DAY) year = today.y;
        const t = occurrence(r.mmdd, year).t;
        const days = Math.round((t - todayT) / DAY);
        if (days < -7 || days > 30) continue;
        out.push({ row: r, year, t, days });
      } else {
        if (month !== view) continue;
        year = view >= today.m ? today.y : today.y + 1;
        const t = occurrence(r.mmdd, year).t;
        out.push({ row: r, year, t, days: Math.round((t - todayT) / DAY) });
      }
    }
    return out.sort((a, b) => a.t - b.t || a.row.firstName.localeCompare(b.row.firstName));
  }, [rows, view, today.y, today.m, todayMmdd, todayT]);

  const giftOf = (r: BirthdayRow, year: number): Gift => {
    const local = gifts[`${r.id}:${year}`];
    if (local) return local;
    const s = year === today.y ? r.giftStatus : r.giftStatusNext;
    const n = year === today.y ? r.giftNote : r.giftNoteNext;
    return { status: (s as GiftStatus) ?? null, note: n ?? "" };
  };

  const counts = { da_fare: 0, pronto: 0, consegnato: 0, none: 0 };
  for (const x of list) {
    const s = giftOf(x.row, x.year).status;
    counts[s ?? "none"]++;
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[26px] font-semibold tracking-tight"><T k="birthdays.title" /></h1>
          <p className="mt-1 max-w-xl text-[14px] text-ink-2"><T k="birthdays.subtitle" /></p>
        </div>
        <Button variant="primary" onClick={() => setAdding(true)} icon={<Plus size={18} strokeWidth={1.5} />}>
          <T k="birthdays.add" />
        </Button>
      </header>

      <div role="radiogroup" aria-label={tb("birthdays.when")} className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:flex-wrap md:px-0">
        <Pill active={view === 0} onClick={() => setView(0)}>
          <T k="birthdays.upcoming" variant="compact" />
        </Pill>
        {months.map((m) => (
          <Pill key={m} active={view === m} onClick={() => setView(m)}>
            <span className="num">{mode === "it" ? MONTHS_IT[m - 1] : `${m}月`}</span>
          </Pill>
        ))}
      </div>

      {list.length ? (
        <p className="flex flex-wrap gap-x-4 gap-y-1 text-[13.5px] text-ink-2">
          <span><T k="birthdays.count" v={{ n: list.length }} variant="inline" /></span>
          {counts.da_fare ? <span className="text-warn"><T k="gift.status.da_fare" variant="compact" /> {counts.da_fare}</span> : null}
          {counts.pronto ? <span className="text-brass-ink"><T k="gift.status.pronto" variant="compact" /> {counts.pronto}</span> : null}
          {counts.consegnato ? <span className="text-ok"><T k="gift.status.consegnato" variant="compact" /> {counts.consegnato}</span> : null}
        </p>
      ) : null}

      {list.length ? (
        <ul className="grid gap-3 lg:grid-cols-2">
          {list.map(({ row, year, t, days }) => (
            <BirthdayItem
              key={`${row.id}:${year}`}
              row={row}
              year={year}
              t={t}
              days={days}
              gift={giftOf(row, year)}
              onGift={(g) => setGifts((x) => ({ ...x, [`${row.id}:${year}`]: g }))}
              template={template}
              centro={ref.centerName}
            />
          ))}
        </ul>
      ) : (
        <div className="rounded-2xl border border-dashed border-line-strong px-5 py-8 text-center text-[14px] text-ink-2">
          <Cake size={26} strokeWidth={1.3} className="mx-auto mb-2 text-it" aria-hidden="true" />
          <T k={view === 0 ? "birthdays.emptyUpcoming" : "birthdays.emptyMonth"} />
        </div>
      )}

      {missing > 0 ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-brass-soft/60 px-5 py-4 text-[14px]">
          <T k="birthdays.missing" v={{ n: missing }} />
          <Button size="sm" onClick={() => setAdding(true)} icon={<Plus size={16} strokeWidth={1.5} />}>
            <T k="birthdays.add" variant="compact" />
          </Button>
        </div>
      ) : null}

      {adding ? <AddBirthdaySheet open={adding} onClose={() => setAdding(false)} /> : null}
    </div>
  );
}

const MONTHS_IT = ["Gen", "Feb", "Mar", "Apr", "Mag", "Giu", "Lug", "Ago", "Set", "Ott", "Nov", "Dic"];

function Pill({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={active}
      onClick={onClick}
      className={`min-h-10 shrink-0 whitespace-nowrap rounded-full border px-4 text-[14px] transition-colors duration-150 ${active ? "on-pine border-pine bg-pine font-medium text-on-pine" : "border-line-strong bg-surface text-ink-2 hover:border-ink-2 hover:text-ink"}`}
    >
      {children}
    </button>
  );
}

const GIFT_STYLE: Record<GiftStatus, string> = {
  da_fare: "border-warn bg-warn-soft text-warn",
  pronto: "border-brass bg-brass-soft text-brass-ink",
  consegnato: "border-ok bg-ok-soft text-ok",
};

function BirthdayItem({ row, year, t, days, gift, onGift, template, centro }: { row: BirthdayRow; year: number; t: number; days: number; gift: Gift; onGift: (g: Gift) => void; template: TemplateLite | null; centro: string }) {
  const { tb, mode } = useLang();
  const toast = useToast();
  const [, start] = useTransition();
  const [note, setNote] = useState(gift.note);
  const d = new Date(t);
  const age = year - Number(row.birthDate.slice(0, 4));
  const isToday = days === 0;

  const save = (next: Gift, prev: Gift) => {
    onGift(next);
    start(async () => {
      const r = await setGift(row.id, year, { status: next.status, note: next.note });
      if (!r.ok) {
        onGift(prev);
        toast(r.error ?? "errors.generic", { tone: "bad" });
      } else if (next.status !== prev.status && next.status) toast(`gift.toast.${next.status}`, { v: { name: row.firstName } });
    });
  };

  return (
    <li className={`rounded-2xl border bg-surface p-4 ${isToday ? "border-brass" : "border-line"}`}>
      <div className="flex items-start gap-3">
        <div className={`flex w-14 shrink-0 flex-col items-center justify-center rounded-2xl py-2 ${isToday ? "bg-brass text-white" : "bg-pine-soft text-pine-ink"}`} aria-hidden="true">
          <span className="num text-[12px] leading-none">{mode === "it" ? MONTHS_IT[d.getUTCMonth()] : `${d.getUTCMonth() + 1}月`}</span>
          <span className="num mt-1 text-[22px] font-semibold leading-none">{d.getUTCDate()}</span>
        </div>
        <div className="min-w-0 flex-1">
          <Link href={`/clienti/${row.id}`} className="block truncate text-[16px] font-medium hover:underline">
            {row.firstName} {row.lastName}
          </Link>
          <p className={`text-[13px] ${isToday ? "font-medium text-brass-ink" : "text-ink-2"}`}>
            {isToday ? <T k="birthdays.today" variant="inline" /> : days > 0 ? <T k="birthdays.inDays" v={{ n: days }} variant="inline" /> : <T k="birthdays.daysAgo" v={{ n: -days }} variant="inline" />}
            {age > 0 && age < 110 ? <> · <T k="birthdays.turns" v={{ n: age }} variant="inline" /></> : null}
          </p>
          <p className="num text-[12.5px] text-it">
            <T k="clients.visitsN" v={{ n: row.visitCount }} variant="compact" />
            {row.lastVisit ? <> · <T k="birthdays.lastVisit" variant="compact" /> {fmtDate(row.lastVisit, mode)}</> : null}
          </p>
        </div>
        <CallButton phone={row.phoneE164} />
      </div>

      <div className="mt-3 border-t border-line pt-3">
        <div className="mb-2 flex items-center gap-1.5 text-[12.5px] font-medium text-ink-2">
          <Gift size={14} strokeWidth={1.6} aria-hidden="true" />
          <T k="gift.title" v={{ year }} variant="inline" />
        </div>
        <div role="radiogroup" aria-label={`${tb("gift.title", { year })}: ${row.firstName}`} className="flex flex-wrap gap-2">
          {GIFT_STATUSES.map((s) => {
            const on = gift.status === s;
            return (
              <button
                key={s}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => save({ ...gift, status: on ? null : s }, gift)}
                className={`inline-flex min-h-10 items-center gap-1.5 rounded-full border px-3.5 text-[13.5px] transition-colors duration-150 ${on ? `${GIFT_STYLE[s]} font-medium` : "border-line-strong bg-surface text-ink-2 hover:border-ink-2 hover:text-ink"}`}
              >
                {on ? <Check size={14} strokeWidth={2} aria-hidden="true" /> : null}
                <T k={`gift.status.${s}`} variant="compact" />
              </button>
            );
          })}
        </div>
        <div className="mt-2.5 flex flex-wrap items-center gap-2">
          <input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            onBlur={() => {
              if (note.trim() !== gift.note.trim()) save({ status: gift.status ?? "da_fare", note: note.trim() }, gift);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") (e.target as HTMLInputElement).blur();
            }}
            maxLength={300}
            placeholder={tb("gift.notePlaceholder")}
            aria-label={`${tb("gift.note")}: ${row.firstName}`}
            className={`${controlClass} !min-h-10 !rounded-full !py-2 text-[14px] sm:flex-1`}
          />
          <WaButton phone={row.phoneE164} template={template} vars={{ nome: row.firstName, centro }} marketingConsent={row.marketingConsent} />
        </div>
      </div>
    </li>
  );
}
