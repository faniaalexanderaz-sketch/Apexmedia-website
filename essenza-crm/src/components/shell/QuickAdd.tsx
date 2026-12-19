"use client";
import { BookOpen, Cake, Camera, CalendarClock, CalendarPlus, MessageCircle, ChartColumn, ChevronRight, FileSpreadsheet, Gift, LogOut, Settings, Ticket, UserPlus, CalendarDays, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { T } from "@/components/i18n/T";
import { Sheet } from "@/components/ui/Sheet";

export type QuickAction = "appointment" | "visit" | "client" | "birthday" | "voucher";

type Item = { icon: LucideIcon; k: string; hint: string; tone?: "pine" | "brass" } & ({ action: QuickAction } | { href: string });

/** "+ Aggiungi": tutte le cose nuove da un solo tasto. */
export function QuickAddSheet({ open, onClose, onPick, canImport }: { open: boolean; onClose: () => void; onPick: (a: QuickAction) => void; canImport: boolean }) {
  const items: Item[] = [
    { icon: CalendarClock, k: "quick.appointment", hint: "quick.appointmentHint", action: "appointment", tone: "pine" },
    { icon: CalendarPlus, k: "quick.visit", hint: "quick.visitHint", action: "visit" },
    { icon: UserPlus, k: "quick.client", hint: "quick.clientHint", action: "client" },
    { icon: Cake, k: "quick.birthday", hint: "quick.birthdayHint", action: "birthday", tone: "brass" },
    { icon: Ticket, k: "quick.voucher", hint: "quick.voucherHint", action: "voucher" },
  ];
  if (canImport) items.push({ icon: Camera, k: "quick.photo", hint: "quick.photoHint", href: "/clienti/foto", tone: "pine" });
  if (canImport) items.push({ icon: FileSpreadsheet, k: "quick.import", hint: "quick.importHint", href: "/impostazioni?sez=dati" });
  return (
    <Sheet open={open} onClose={onClose} title="quick.title" width={460}>
      <ul className="space-y-2.5">
        {items.map((it) => (
          <li key={it.k}>
            <BigPill item={it} onClose={onClose} onPick={onPick} />
          </li>
        ))}
      </ul>
    </Sheet>
  );
}

function BigPill({ item, onClose, onPick }: { item: Item; onClose: () => void; onPick: (a: QuickAction) => void }) {
  const Icon = item.icon;
  const cls = `flex min-h-16 w-full items-center gap-3.5 rounded-full border px-2.5 py-2 pr-5 text-left transition-colors duration-150 ${item.tone === "pine" ? "on-pine border-pine bg-pine text-on-pine" : "border-line-strong bg-surface hover:border-ink-2"}`;
  const dot = item.tone === "pine" ? "bg-white/15" : item.tone === "brass" ? "bg-brass-soft text-brass-ink" : "bg-pine-soft text-pine-ink";
  const inner = (
    <>
      <span className={`inline-flex size-12 shrink-0 items-center justify-center rounded-full ${dot}`} aria-hidden="true">
        <Icon size={21} strokeWidth={1.6} />
      </span>
      <span className="min-w-0 flex-1">
        <T k={item.k} className="block text-[16px] font-medium" />
        <T k={item.hint} variant="compact" className={`block text-[12.5px] ${item.tone === "pine" ? "opacity-80" : "text-ink-2"}`} />
      </span>
      <ChevronRight size={18} strokeWidth={1.5} aria-hidden="true" className="shrink-0 opacity-60" />
    </>
  );
  if ("href" in item)
    return (
      <Link href={item.href} onClick={onClose} className={cls}>
        {inner}
      </Link>
    );
  return (
    <button
      type="button"
      className={cls}
      onClick={() => {
        onClose();
        onPick(item.action);
      }}
    >
      {inner}
    </button>
  );
}

/** Menu "Altro" sul telefono: le pagine che non stanno nella barra in basso. */
export function MoreSheet({ open, onClose, canSeeMoney, onLogout }: { open: boolean; onClose: () => void; canSeeMoney: boolean; onLogout: () => void }) {
  const links: { href: string; k: string; icon: LucideIcon }[] = [
    { href: "/messaggi", k: "nav.messages", icon: MessageCircle },
    { href: "/compleanni", k: "nav.birthdays", icon: Cake },
    { href: "/visite", k: "nav.visits", icon: CalendarDays },
    { href: "/buoni", k: "nav.vouchers", icon: Gift },
    ...(canSeeMoney ? [{ href: "/statistiche", k: "nav.stats", icon: ChartColumn }] : []),
    { href: "/guida", k: "nav.guide", icon: BookOpen },
    { href: "/impostazioni", k: "nav.settings", icon: Settings },
  ];
  return (
    <Sheet open={open} onClose={onClose} title="nav.more" width={420}>
      <ul className="space-y-2">
        {links.map((l) => {
          const Icon = l.icon;
          return (
            <li key={l.href}>
              <Link href={l.href} onClick={onClose} className="flex min-h-14 items-center gap-3 rounded-full border border-line-strong bg-surface px-2 pr-5 hover:border-ink-2">
                <span className="inline-flex size-10 items-center justify-center rounded-full bg-pine-soft text-pine-ink" aria-hidden="true">
                  <Icon size={19} strokeWidth={1.6} />
                </span>
                <T k={l.k} className="flex-1 text-[15.5px] font-medium" />
                <ChevronRight size={18} strokeWidth={1.5} aria-hidden="true" className="text-it" />
              </Link>
            </li>
          );
        })}
        <li>
          <button type="button" onClick={onLogout} className="flex min-h-14 w-full items-center gap-3 rounded-full px-2 pr-5 text-left text-ink-2 hover:bg-sunk">
            <span className="inline-flex size-10 items-center justify-center rounded-full bg-sunk" aria-hidden="true">
              <LogOut size={18} strokeWidth={1.6} />
            </span>
            <T k="auth.logout" className="flex-1 text-[15px]" />
          </button>
        </li>
      </ul>
    </Sheet>
  );
}
