"use client";
import { Check, Gift, Plus, Search, Trash2, Undo2 } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { WaButton } from "@/components/common/Contact";
import type { TemplateLite } from "@/components/common/templates";
import { useLang } from "@/components/i18n/LangProvider";
import { T } from "@/components/i18n/T";
import { useApp } from "@/components/shell/AppContext";
import { Button, IconButton } from "@/components/ui/Button";
import { useConfirm } from "@/components/ui/Confirm";
import { controlClass } from "@/components/ui/Field";
import { useToast } from "@/components/ui/Toast";
import { VoucherSheet } from "@/components/vouchers/VoucherSheet";
import { deleteVoucher, setVoucherRedeemed } from "@/lib/actions/vouchers";
import { addDaysIso } from "@/lib/calendar";
import { LOYALTY_SIZE } from "@/lib/enums";
import { fmtDate, fmtMoney } from "@/lib/format";
import { normalizeText } from "@/lib/search";
import { displayVoucherCode } from "@/lib/voucher-code";
import { itDate } from "@/lib/whatsapp";

type Voucher = {
  id: string;
  code: string;
  valueCents: number | null;
  description: string | null;
  buyerClientId: string | null;
  buyerName: string | null;
  beneficiaryName: string | null;
  beneficiaryClientId: string | null;
  issuedAt: string;
  expiresAt: string | null;
  redeemedAt: string | null;
  redeemedVisitId: string | null;
  notes: string | null;
  contactPhone: string | null;
  contactFirstName: string | null;
};
type Card = { id: string; clientId: string; stamps: number; startedAt: string; reward7RedeemedAt: string | null; firstName: string; lastName: string; phoneE164: string | null };
type Pkg = { id: string; clientId: string; name: string; sessionsTotal: number; sessionsUsed: number; expiresAt: string | null; purchasedAt: string; firstName: string; lastName: string };
type Filter = "valid" | "expiring" | "used" | "expired" | "all";

export function VouchersView({ tab, today, vouchers, cards, packages, template, initialQuery }: { tab: "buoni" | "fedelta" | "pacchetti"; today: string; vouchers: Voucher[]; cards: Card[]; packages: Pkg[]; template: TemplateLite | null; initialQuery: string }) {
  const { tb } = useLang();
  const router = useRouter();
  const pathname = usePathname();
  const [newOpen, setNewOpen] = useState(false);
  const rewards = cards.filter((c) => c.stamps >= LOYALTY_SIZE || (c.stamps >= 7 && !c.reward7RedeemedAt)).length;
  const tabs = [
    { k: "buoni", label: "vouchers.tab.vouchers", n: vouchers.filter((v) => !v.redeemedAt && (!v.expiresAt || v.expiresAt >= today)).length },
    { k: "fedelta", label: "vouchers.tab.loyalty", n: rewards },
    { k: "pacchetti", label: "vouchers.tab.packages", n: packages.length },
  ] as const;

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-[26px] font-semibold tracking-tight"><T k="nav.vouchers" /></h1>
        <Button variant="primary" onClick={() => setNewOpen(true)} icon={<Plus size={18} strokeWidth={1.5} />}>
          <T k="vouchers.new" />
        </Button>
      </header>
      <div role="tablist" aria-label={tb("nav.vouchers")} className="flex flex-wrap gap-2">
        {tabs.map((t) => (
          <button
            key={t.k}
            role="tab"
            aria-selected={tab === t.k}
            onClick={() => router.push(t.k === "buoni" ? pathname : `${pathname}?tab=${t.k}`)}
            className={`flex min-h-11 items-center gap-2 rounded-full border px-4 text-[15px] transition-colors ${tab === t.k ? "on-pine border-pine bg-pine font-medium text-on-pine" : "border-line-strong bg-surface text-ink-2 hover:border-ink-2 hover:text-ink"}`}
          >
            <T k={t.label} variant="compact" />
            {t.n ? <span className={`num rounded-full px-2 text-[12px] ${tab === t.k ? "bg-white/20 text-on-pine" : t.k === "fedelta" ? "bg-brass-soft text-brass-ink" : "bg-sunk text-ink-2"}`}>{t.n}</span> : null}
          </button>
        ))}
      </div>
      {tab === "buoni" ? <VoucherList vouchers={vouchers} today={today} template={template} initialQuery={initialQuery} /> : tab === "fedelta" ? <CardList cards={cards} /> : <PackageList packages={packages} today={today} />}
      {newOpen ? <VoucherSheet open={newOpen} onClose={() => setNewOpen(false)} /> : null}
    </div>
  );
}

function stateOf(v: Voucher, today: string) {
  if (v.redeemedAt) return "used" as const;
  if (v.expiresAt && v.expiresAt < today) return "expired" as const;
  return "valid" as const;
}

function VoucherList({ vouchers, today, template, initialQuery }: { vouchers: Voucher[]; today: string; template: TemplateLite | null; initialQuery: string }) {
  const { mode, tb } = useLang();
  const { user, ref } = useApp();
  const toast = useToast();
  const confirm = useConfirm();
  const router = useRouter();
  const [, start] = useTransition();
  const [q, setQ] = useState(initialQuery);
  const [filter, setFilter] = useState<Filter>("valid");
  const soon = addDaysIso(today, 30);

  const list = useMemo(() => {
    const code = q.toUpperCase().replace(/[^A-Z0-9]/g, "");
    const nq = normalizeText(q);
    return vouchers.filter((v) => {
      const s = stateOf(v, today);
      if (filter === "valid" && s !== "valid") return false;
      if (filter === "expiring" && !(s === "valid" && v.expiresAt && v.expiresAt <= soon)) return false;
      if (filter === "used" && s !== "used") return false;
      if (filter === "expired" && s !== "expired") return false;
      if (!q.trim()) return true;
      return (code.length >= 2 && v.code.includes(code)) || normalizeText(`${v.beneficiaryName ?? ""} ${v.buyerName ?? ""} ${v.description ?? ""}`).includes(nq);
    });
  }, [vouchers, q, filter, today, soon]);

  const toggle = (v: Voucher) =>
    start(async () => {
      const r = await setVoucherRedeemed(v.id, !v.redeemedAt);
      if (!r.ok) return toast(r.error, { tone: "bad" });
      toast(v.redeemedAt ? "vouchers.markedValid" : "vouchers.markedUsed");
      router.refresh();
    });

  const remove = async (v: Voucher) => {
    if (!(await confirm({ title: "vouchers.deleteConfirm", body: "common.cannotUndo", confirm: "common.delete", danger: true }))) return;
    start(async () => {
      const r = await deleteVoucher(v.id);
      if (!r.ok) return toast(r.error, { tone: "bad" });
      toast("vouchers.deleted");
      router.refresh();
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <label className="relative min-w-[240px] flex-1">
          <span className="sr-only">{tb("vouchers.searchPlaceholder")}</span>
          <Search size={18} strokeWidth={1.5} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-it" aria-hidden="true" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={tb("vouchers.searchPlaceholder")} className={`${controlClass} pl-10`} autoCapitalize="characters" />
        </label>
        <div role="radiogroup" aria-label={tb("clients.filters")} className="flex flex-wrap gap-1">
          {(["valid", "expiring", "used", "expired", "all"] as const).map((f) => (
            <button key={f} type="button" role="radio" aria-checked={filter === f} onClick={() => setFilter(f)} className={`min-h-10 rounded-full border px-4 text-[13.5px] ${filter === f ? "border-pine bg-pine-soft text-pine-ink" : "border-line text-ink-2 hover:border-ink-2"}`}>
              <T k={`vouchers.filter.${f}`} variant="compact" />
            </button>
          ))}
        </div>
      </div>
      {list.length === 0 ? (
        <p className="py-6 text-[15px] text-ink-2"><T k={vouchers.length ? "vouchers.noMatch" : "vouchers.empty"} /></p>
      ) : (
        <ul className="divide-y divide-line rounded-lg border border-line bg-surface">
          {list.map((v) => {
            const s = stateOf(v, today);
            const expiring = s === "valid" && !!v.expiresAt && v.expiresAt <= soon;
            return (
              <li key={v.id} className="grid gap-x-4 gap-y-2 px-4 py-3 md:grid-cols-[9rem_1fr_auto] md:items-center">
                <div>
                  <p className="num text-[17px] font-semibold tracking-[0.1em]">{displayVoucherCode(v.code)}</p>
                  <p className={`text-[12.5px] ${s === "valid" ? (expiring ? "text-warn" : "text-ok") : s === "expired" ? "text-bad" : "text-it"}`}>
                    <T k={`vouchers.state.${s}`} variant="compact" />
                    {v.expiresAt && s !== "used" ? <span className="num"> · {fmtDate(v.expiresAt, mode)}</span> : null}
                    {s === "used" && v.redeemedAt ? <span className="num"> · {fmtDate(v.redeemedAt, mode)}</span> : null}
                  </p>
                </div>
                <div className="min-w-0 text-[14px]">
                  <p className="text-[15px] font-medium">{v.valueCents != null ? <span className="num">{fmtMoney(v.valueCents, mode)}</span> : v.description}</p>
                  <p className="text-ink-2">
                    {v.buyerClientId ? <Link href={`/clienti/${v.buyerClientId}`} className="hover:underline">{v.buyerName}</Link> : <T k="vouchers.noBuyer" variant="compact" />}
                    {" → "}
                    {v.beneficiaryClientId ? <Link href={`/clienti/${v.beneficiaryClientId}`} className="hover:underline">{v.beneficiaryName}</Link> : v.beneficiaryName || "—"}
                  </p>
                  <p className="num text-[12.5px] text-it"><T k="vouchers.issuedOn" v={{ date: fmtDate(v.issuedAt, mode) }} variant="compact" /></p>
                </div>
                <div className="flex flex-wrap items-center gap-1 md:justify-end">
                  {expiring && template && v.contactPhone ? (
                    <WaButton phone={v.contactPhone} template={template} vars={{ nome: v.contactFirstName ?? "", codice: displayVoucherCode(v.code), data: v.expiresAt ? itDate(v.expiresAt) : "", centro: ref.centerName }} />
                  ) : null}
                  {!v.redeemedVisitId ? (
                    <Button size="sm" variant="secondary" onClick={() => toggle(v)} icon={v.redeemedAt ? <Undo2 size={15} strokeWidth={1.5} /> : <Check size={15} strokeWidth={1.5} />}>
                      <T k={v.redeemedAt ? "vouchers.markValid" : "vouchers.markUsed"} variant="compact" />
                    </Button>
                  ) : (
                    <span className="px-2 text-[12.5px] text-it"><T k="vouchers.usedInVisit" variant="compact" /></span>
                  )}
                  {user.role !== "operatrice" && !v.redeemedAt ? (
                    <IconButton label={tb("common.delete")} onClick={() => remove(v)} className="hover:!text-bad">
                      <Trash2 size={16} strokeWidth={1.5} />
                    </IconButton>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function CardList({ cards }: { cards: Card[] }) {
  const { tb } = useLang();
  if (!cards.length) return <p className="py-6 text-[15px] text-ink-2"><T k="loyalty.noneActive" /></p>;
  return (
    <div className="space-y-3">
      <p className="text-[14px] text-ink-2"><T k="loyalty.listHint" variant="inline" /></p>
      <ul className="divide-y divide-line rounded-lg border border-line bg-surface">
        {cards.map((c) => {
          const due12 = c.stamps >= LOYALTY_SIZE;
          const due7 = c.stamps >= 7 && !c.reward7RedeemedAt;
          return (
            <li key={c.id}>
              <Link href={`/clienti/${c.clientId}`} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 hover:bg-sunk/50">
                <span className="min-w-40 flex-1 text-[15px] font-medium">{c.firstName} {c.lastName}</span>
                <span className="flex gap-[3px]" aria-label={tb("loyalty.cardAria", { n: c.stamps, total: LOYALTY_SIZE })} role="img">
                  {Array.from({ length: LOYALTY_SIZE }, (_, i) => (
                    <span key={i} className={`size-3.5 rounded-[3px] border ${i < c.stamps ? (i === 6 || i === 11 ? "border-brass bg-brass" : "border-pine bg-pine") : i === 6 || i === 11 ? "border-dashed border-brass" : "border-line-strong"}`} />
                  ))}
                </span>
                <span className="num w-14 text-right text-[14px] text-ink-2">{c.stamps}/{LOYALTY_SIZE}</span>
                <span className="w-full text-[13px] sm:w-56 sm:text-right">
                  {due12 || due7 ? (
                    <span className="inline-flex items-center gap-1.5 text-brass-ink">
                      <Gift size={15} strokeWidth={1.5} aria-hidden="true" />
                      <T k={due12 ? "loyalty.due12" : "loyalty.due7"} variant="compact" />
                    </span>
                  ) : (
                    <span className="text-it"><T k="loyalty.toNext" v={{ n: (c.stamps < 7 ? 7 : LOYALTY_SIZE) - c.stamps }} variant="compact" /></span>
                  )}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function PackageList({ packages, today }: { packages: Pkg[]; today: string }) {
  const { mode } = useLang();
  if (!packages.length) return <p className="py-6 text-[15px] text-ink-2"><T k="packages.noneOpen" /></p>;
  return (
    <ul className="divide-y divide-line rounded-lg border border-line bg-surface">
      {packages.map((p) => {
        const left = p.sessionsTotal - p.sessionsUsed;
        const expired = !!p.expiresAt && p.expiresAt < today;
        return (
          <li key={p.id}>
            <Link href={`/clienti/${p.clientId}`} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3 hover:bg-sunk/50">
              <span className="min-w-40 flex-1">
                <span className="block text-[15px] font-medium">{p.firstName} {p.lastName}</span>
                <span className="block text-[13.5px] text-ink-2">{p.name}</span>
              </span>
              <span className="text-[14px] text-ok"><T k="packages.left" v={{ n: left }} variant="compact" /></span>
              <span className={`num w-full text-[13px] sm:w-44 sm:text-right ${expired ? "text-bad" : "text-it"}`}>
                {p.expiresAt ? <T k="packages.expires" v={{ date: fmtDate(p.expiresAt, mode) }} variant="compact" /> : <T k="packages.noExpiry" variant="compact" />}
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
