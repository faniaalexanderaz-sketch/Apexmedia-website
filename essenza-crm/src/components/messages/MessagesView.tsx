"use client";
import { Cake, CalendarClock, HeartHandshake, MessageCircle, PackageOpen, PenLine, Phone, Smile, Ticket, TimerReset, UserRoundX, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { ClientPicker, type PickedClient } from "@/components/clients/ClientPicker";
import { TemplatePreview, WaButton } from "@/components/common/Contact";
import type { TemplateLite } from "@/components/common/templates";
import { useLang } from "@/components/i18n/LangProvider";
import { Bi, T } from "@/components/i18n/T";
import { useApp } from "@/components/shell/AppContext";
import { Chip } from "@/components/ui/Chip";
import { markMessageSent, clientForMessage } from "@/lib/actions/appointments";
import { fmtDate, fmtDayMonth } from "@/lib/format";
import type { MsgList, MsgRow } from "@/lib/server/queries";
import { displayVoucherCode } from "@/lib/voucher-code";
import { itDate, type TemplateVars } from "@/lib/whatsapp";

/** Ordine e icone delle liste: prima le cose che scadono (domani, oggi), poi il resto. */
const META: Record<string, { icon: LucideIcon }> = {
  promemoria: { icon: CalendarClock },
  compleanno: { icon: Cake },
  rischio: { icon: UserRoundX },
  richiamo: { icon: TimerReset },
  pacchetto_finito: { icon: PackageOpen },
  pacchetto_scadenza: { icon: PackageOpen },
  buono_scadenza: { icon: Ticket },
  grazie: { icon: Smile },
};

export function MessagesView({ lists, initial, recontactDays }: { lists: MsgList[]; initial: string | null; recontactDays: number }) {
  const first = lists.find((l) => l.rows.some((r) => !r.sent))?.key ?? lists[0]?.key ?? "scrivi";
  const [tab, setTab] = useState<string>(initial && (initial === "scrivi" || lists.some((l) => l.key === initial)) ? initial : first);
  const current = lists.find((l) => l.key === tab);
  const choose = (k: string) => {
    setTab(k);
    // sul telefono la lista è sotto i tasti: ci si porta lì
    if (window.matchMedia("(max-width: 767px)").matches) window.setTimeout(() => document.getElementById("msg-panel")?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2.5 text-[24px] font-semibold tracking-tight">
          <span className="inline-flex size-10 items-center justify-center rounded-full bg-ok-soft text-ok" aria-hidden="true"><MessageCircle size={21} strokeWidth={1.7} /></span>
          <T k="messages.title" />
        </h1>
        <p className="mt-2 max-w-2xl text-[15px] text-ink-2"><T k="messages.howItWorks" /></p>
      </div>

      {/* Le liste: tasti grandi con il numero di persone a cui scrivere */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
        {lists.map((l) => {
          const Icon = META[l.key]?.icon ?? MessageCircle;
          const todo = l.rows.filter((r) => !r.sent).length;
          const active = tab === l.key;
          return (
            <button
              key={l.key}
              type="button"
              onClick={() => choose(l.key)}
              aria-pressed={active}
              className={`flex min-h-[4.5rem] items-center gap-2.5 rounded-2xl border px-3 py-2.5 text-left transition-colors ${active ? "on-pine border-pine bg-pine text-on-pine" : "border-line-strong bg-surface hover:border-ink-2"}`}
            >
              <span className={`hidden size-9 shrink-0 items-center justify-center rounded-full sm:inline-flex ${active ? "bg-white/15" : "bg-pine-soft text-pine-ink"}`} aria-hidden="true">
                <Icon size={18} strokeWidth={1.6} />
              </span>
              <span className="flex min-w-0 flex-1 flex-col items-start">
                <T k={`messages.list.${l.key}.short`} className="text-[14px] font-medium leading-snug" />
              </span>
              <span className={`num inline-flex min-w-7 items-center justify-center rounded-full px-2 py-0.5 text-[13px] font-semibold ${todo ? (active ? "bg-white text-pine" : "bg-ok text-[var(--on-ok)]") : active ? "bg-white/15" : "bg-sunk text-it"}`}>{todo}</span>
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => choose("scrivi")}
          aria-pressed={tab === "scrivi"}
          className={`flex min-h-[4.5rem] items-center gap-2.5 rounded-2xl border px-3 py-2.5 text-left transition-colors ${tab === "scrivi" ? "on-pine border-pine bg-pine text-on-pine" : "border-dashed border-line-strong bg-surface hover:border-ink-2"}`}
        >
          <span className={`hidden size-9 shrink-0 items-center justify-center rounded-full sm:inline-flex ${tab === "scrivi" ? "bg-white/15" : "bg-brass-soft text-brass-ink"}`} aria-hidden="true">
            <PenLine size={18} strokeWidth={1.6} />
          </span>
          <span className="flex min-w-0 flex-1 flex-col items-start">
            <T k="messages.list.scrivi.short" className="text-[14px] font-medium leading-snug" />
          </span>
        </button>
      </div>

      <div id="msg-panel" className="scroll-mt-20">{tab === "scrivi" ? <FreeMessage /> : current ? <ListPanel list={current} recontactDays={recontactDays} /> : null}</div>
    </div>
  );
}

function ListPanel({ list, recontactDays }: { list: MsgList; recontactDays: number }) {
  const { ref } = useApp();
  const template = ref.templates.find((t) => t.key === list.template) ?? null;
  const todo = list.rows.filter((r) => !r.sent);
  const done = list.rows.filter((r) => r.sent);

  return (
    <section aria-labelledby="list-title" className="space-y-3">
      <div>
        <h2 id="list-title" className="text-[19px] font-semibold"><T k={`messages.list.${list.key}.title`} variant="inline" /></h2>
        <p className="mt-1 text-[14px] text-ink-2"><T k={`messages.list.${list.key}.hint`} v={{ days: recontactDays }} /></p>
        {template ? <TemplatePreview template={template} vars={{ nome: "Giulia", centro: ref.centerName, data: "20/12/2026", ora: "15:00", codice: "K7MP Q2XA", pacchetto: "10 massaggi", sedute: "2" }} /> : null}
        {template?.isPromo ? <p className="mt-1 text-[12.5px] text-it"><T k="messages.promoNote" variant="compact" /></p> : null}
      </div>

      {list.rows.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-line-strong px-5 py-8 text-center text-[15px] text-ink-2"><T k={`messages.list.${list.key}.empty`} /></p>
      ) : (
        <>
          {todo.length === 0 ? (
            <p className="rounded-2xl bg-ok-soft px-4 py-3 text-[15px] font-medium text-ok"><T k="messages.allDone" /></p>
          ) : null}
          <ul className="space-y-2">
            {[...todo, ...done].map((r) => (
              <MsgItem key={`${r.clientId}-${r.ref}`} row={r} list={list} template={template} />
            ))}
          </ul>
        </>
      )}
    </section>
  );
}

function MsgItem({ row, list, template }: { row: MsgRow; list: MsgList; template: TemplateLite | null }) {
  const { ref } = useApp();
  const { mode } = useLang();
  const [sent, setSent] = useState(row.sent);
  const t = ref.treatments.find((x) => x.id === row.treatmentId);
  const vars: TemplateVars = {
    nome: row.firstName,
    centro: ref.centerName,
    data: row.date ? itDate(row.date) : undefined,
    ora: row.time ?? undefined,
    codice: row.code ? displayVoucherCode(row.code) : undefined,
    pacchetto: row.pkg ?? undefined,
    sedute: row.left != null ? String(row.left) : undefined,
    trattamento: t?.nameIt,
  };
  return (
    <li className={`flex flex-wrap items-center gap-x-3 gap-y-2 rounded-2xl border bg-surface p-3.5 ${sent ? "border-line opacity-70" : "border-line"}`}>
      <Link href={`/clienti/${row.clientId}`} className="min-w-0 flex-1 basis-48">
        <span className="block truncate text-[16.5px] font-semibold">{row.firstName} {row.lastName}</span>
        <span className="num block text-[13.5px] text-ink-2"><Detail row={row} list={list.key} mode={mode} treatment={t ? <Bi zh={t.nameZh} it={t.nameIt} variant="inline" /> : null} /></span>
      </Link>
      {row.phoneE164 ? (
        <a href={`tel:${row.phoneE164}`} className="inline-flex size-11 items-center justify-center rounded-full text-ink-2 hover:bg-sunk" aria-label="Tel">
          <Phone size={18} strokeWidth={1.5} />
        </a>
      ) : null}
      {row.phoneE164 ? (
        <WaButton
          phone={row.phoneE164}
          template={template}
          vars={vars}
          marketingConsent={row.marketingConsent}
          variant="big"
          sent={sent}
          onSent={() => {
            setSent(true);
            void markMessageSent(row.clientId, list.template, row.ref);
          }}
        />
      ) : (
        <span className="text-[13px] text-it"><T k="messages.noPhone" variant="compact" /></span>
      )}
    </li>
  );
}

function Detail({ row, list, mode, treatment }: { row: MsgRow; list: string; mode: "dual" | "zh" | "it"; treatment: React.ReactNode }) {
  switch (list) {
    case "promemoria":
      return <><T k="appointments.tomorrow" variant="compact" /> {row.time}{treatment ? <> · {treatment}</> : null}</>;
    case "compleanno":
      return row.days === 0 ? <span className="font-medium text-brass-ink"><T k="home.birthdays.today" variant="compact" /></span> : <>{fmtDayMonth(row.date, mode)}</>;
    case "rischio":
    case "richiamo":
      return <><T k="home.recontact.daysAgo" v={{ n: row.days ?? 0 }} variant="compact" /> · <T k="clients.visitsN" v={{ n: row.visits ?? 0 }} variant="compact" /></>;
    case "pacchetto_finito":
    case "pacchetto_scadenza":
      return <>{row.pkg} · <T k="messages.left" v={{ n: row.left ?? 0 }} variant="compact" />{row.date ? <> · <T k="messages.expires" v={{ date: fmtDate(row.date, mode) }} variant="compact" /></> : null}</>;
    case "buono_scadenza":
      return <>{row.code ? displayVoucherCode(row.code) : ""} · <T k="messages.expires" v={{ date: fmtDate(row.date, mode) }} variant="compact" /></>;
    case "grazie":
      return <>{fmtDate(row.date, mode)} {row.time}{treatment ? <> · {treatment}</> : null}</>;
    default:
      return null;
  }
}

/** Scrivere a qualsiasi cliente: si sceglie la persona e il messaggio. */
function FreeMessage() {
  const { ref } = useApp();
  const [client, setClient] = useState<PickedClient | null>(null);
  const [info, setInfo] = useState<{ firstName: string; phoneE164: string | null; marketingConsent: boolean } | null>(null);
  const [key, setKey] = useState<string>("");
  const [sent, setSent] = useState(false);
  const usable = ref.templates.filter((t) => !["buono_scadenza", "pacchetto_scadenza", "pacchetto_finito", "promemoria", "conferma"].includes(t.key));
  const template = usable.find((t) => t.key === key) ?? null;
  const vars: TemplateVars = { nome: info?.firstName ?? "", centro: ref.centerName };

  return (
    <section className="space-y-5">
      <div>
        <h2 className="text-[19px] font-semibold"><T k="messages.list.scrivi.title" variant="inline" /></h2>
        <p className="mt-1 text-[14px] text-ink-2"><T k="messages.list.scrivi.hint" /></p>
      </div>
      <div className="max-w-xl">
        <h3 className="mb-2 text-[15px] font-semibold"><T k="messages.step.who" variant="inline" /></h3>
        <ClientPicker
          label=""
          value={client}
          onChange={async (c) => {
            setClient(c);
            setSent(false);
            setInfo(null);
            if (c) setInfo(await clientForMessage(c.id));
          }}
        />
      </div>
      <div>
        <h3 className="mb-2 text-[15px] font-semibold"><T k="messages.step.which" variant="inline" /></h3>
        <div role="radiogroup" className="grid gap-2 sm:grid-cols-2">
          <Chip active={key === "libero"} onClick={() => { setKey("libero"); setSent(false); }} className="!rounded-2xl text-left">
            <T k="messages.emptyMessage" className="items-start" />
          </Chip>
          {usable.map((t) => (
            <Chip key={t.key} active={key === t.key} onClick={() => { setKey(t.key); setSent(false); }} className="!rounded-2xl text-left">
              <Bi zh={t.labelZh} it={t.labelIt} className="items-start" />
            </Chip>
          ))}
        </div>
        {template ? <TemplatePreview template={template} vars={{ ...vars, nome: vars.nome || "Giulia", data: "", ora: "" }} /> : null}
      </div>
      {client && key ? (
        info?.phoneE164 ? (
          <WaButton
            phone={info.phoneE164}
            template={key === "libero" ? null : template}
            vars={vars}
            marketingConsent={info.marketingConsent}
            variant="big"
            sent={sent}
            onSent={() => {
              setSent(true);
              void markMessageSent(client.id, key === "libero" ? "libero" : key, null);
            }}
          />
        ) : info ? (
          <p className="text-[14px] text-it"><T k="messages.noPhone" /></p>
        ) : null
      ) : null}
      <p className="flex items-start gap-2 text-[13px] text-it">
        <HeartHandshake size={16} strokeWidth={1.5} className="mt-0.5 shrink-0" aria-hidden="true" />
        <T k="messages.freeNote" variant="compact" />
      </p>
    </section>
  );
}
