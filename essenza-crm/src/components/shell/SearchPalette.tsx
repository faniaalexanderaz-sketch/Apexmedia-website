"use client";
import { AnimatePresence, motion } from "framer-motion";
import { Gift, Plus, Search, UserRound, CalendarPlus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { createPortal } from "react-dom";
import { useLang } from "@/components/i18n/LangProvider";
import { T } from "@/components/i18n/T";
import { useDebounced } from "@/components/ui/useDebounced";
import { searchAction } from "@/lib/actions/clients";
import { fmtDate, fmtMoney } from "@/lib/format";
import { formatPhone } from "@/lib/phone";
import { displayVoucherCode } from "@/lib/voucher-code";
import { useApp } from "./AppContext";

type Res = Awaited<ReturnType<typeof searchAction>>;
type Item = { key: string; run: () => void; node: React.ReactNode };

/** Casella di ricerca con risultati: clienti per nome, telefono (anche ultime 4 cifre), email, note, tag; codici dei buoni. */
export function SearchBox({ initialQuery = "", onDone, autoFocus = false, inline = false, onEscape }: { initialQuery?: string; onDone?: () => void; autoFocus?: boolean; inline?: boolean; onEscape?: () => void }) {
  const [q, setQ] = useState(initialQuery);
  const dq = useDebounced(q, 150);
  const [res, setRes] = useState<Res>({ clients: [], vouchers: [] });
  const [active, setActive] = useState(0);
  const [, start] = useTransition();
  const input = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const { tb, mode } = useLang();
  const { openNewClient, openVisit } = useApp();

  useEffect(() => {
    if (!autoFocus) return;
    const id = window.setTimeout(() => {
      const el = input.current;
      if (!el) return;
      el.focus();
      el.setSelectionRange(el.value.length, el.value.length);
    }, 20);
    return () => window.clearTimeout(id);
  }, [autoFocus]);

  useEffect(() => {
    if (!dq.trim()) {
      setRes({ clients: [], vouchers: [] });
      return;
    }
    let alive = true;
    start(async () => {
      const r = await searchAction(dq);
      if (alive) {
        setRes(r);
        setActive(0);
      }
    });
    return () => {
      alive = false;
    };
  }, [dq]);

  const go = (fn: () => void) => {
    onDone?.();
    setQ("");
    fn();
  };

  const items: Item[] = q.trim()
    ? [
        ...res.clients.map((c) => ({
          key: c.id,
          run: () => go(() => router.push(`/clienti/${c.id}`)),
          node: (
            <>
              <UserRound size={17} strokeWidth={1.5} className="shrink-0 text-ink-2" aria-hidden="true" />
              <span className="min-w-0 flex-1 truncate font-medium">{c.firstName} {c.lastName}</span>
              <span className="num shrink-0 text-[13px] text-ink-2">{formatPhone(c.phoneE164)}</span>
            </>
          ),
        })),
        ...res.vouchers.map((v) => ({
          key: v.id,
          run: () => go(() => router.push(`/buoni?q=${v.code}`)),
          node: (
            <>
              <Gift size={17} strokeWidth={1.5} className="shrink-0 text-brass-ink" aria-hidden="true" />
              <span className="num shrink-0 font-medium tracking-wider">{displayVoucherCode(v.code)}</span>
              <span className="min-w-0 flex-1 truncate text-[13px] text-ink-2">{v.valueCents ? fmtMoney(v.valueCents, mode) : v.description} {v.beneficiaryName ? `· ${v.beneficiaryName}` : ""}</span>
              <span className="shrink-0 text-[12px]">
                {v.redeemedAt ? <T k="vouchers.status.used" variant="compact" className="text-ink-2" /> : v.expiresAt ? <span className="num text-it">{fmtDate(v.expiresAt, mode)}</span> : null}
              </span>
            </>
          ),
        })),
        {
          key: "new",
          run: () => go(() => openNewClient(/^[\d\s+]+$/.test(q.trim()) ? { phone: q.trim() } : { name: q.trim() })),
          node: (
            <>
              <Plus size={17} strokeWidth={1.5} className="shrink-0 text-pine-ink" aria-hidden="true" />
              <span className="min-w-0 flex-1 truncate text-pine-ink"><T k="search.createWith" v={{ q: q.trim() }} variant="inline" /></span>
            </>
          ),
        },
      ]
    : inline
      ? []
      : [
          {
            key: "nc",
            run: () => go(() => openNewClient()),
            node: (
              <>
                <Plus size={17} strokeWidth={1.5} className="shrink-0 text-ink-2" aria-hidden="true" />
                <T k="clients.new" variant="inline" className="flex-1" />
                <kbd className="num text-[12px] text-it">⌘N</kbd>
              </>
            ),
          },
          {
            key: "nv",
            run: () => go(() => openVisit()),
            node: (
              <>
                <CalendarPlus size={17} strokeWidth={1.5} className="shrink-0 text-ink-2" aria-hidden="true" />
                <T k="visits.register" variant="inline" className="flex-1" />
                <kbd className="num text-[12px] text-it">⌘R</kbd>
              </>
            ),
          },
        ];

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => Math.min(a + 1, items.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      items[active]?.run();
    } else if (e.key === "Escape") {
      if (q) setQ("");
      else onEscape?.();
    }
  };

  const listId = inline ? "home-search-results" : "search-results";
  const results = (
    <ul id={listId} role="listbox" className={inline ? "mt-2 divide-y divide-line overflow-hidden rounded-lg border border-line bg-surface" : "scroll-thin min-h-0 flex-1 overflow-y-auto p-2"}>
      {items.map((it, i) => (
        <li
          key={it.key}
          id={`${listId}-${it.key}`}
          role="option"
          aria-selected={i === active}
          onMouseMove={() => setActive(i)}
          onClick={it.run}
          className={`flex min-h-12 cursor-pointer items-center gap-3 px-3 py-2 ${inline ? "" : "rounded-md"} ${i === active ? "bg-sunk" : ""}`}
        >
          {it.node}
        </li>
      ))}
      {q.trim() && dq === q && !res.clients.length && !res.vouchers.length ? (
        <li className="px-3 py-3 text-[14px] text-ink-2"><T k="search.noResults" variant="inline" /></li>
      ) : null}
    </ul>
  );

  return (
    <>
      <div className={inline ? "relative" : "flex items-center gap-3 border-b border-line px-4"}>
        <Search size={20} strokeWidth={1.5} className={inline ? "pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-2" : "shrink-0 text-ink-2"} aria-hidden="true" />
        <input
          ref={input}
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={onKey}
          placeholder={tb("search.placeholder")}
          aria-label={tb("search.placeholder")}
          role="combobox"
          aria-expanded={items.length > 0}
          aria-controls={listId}
          aria-activedescendant={items[active] ? `${listId}-${items[active].key}` : undefined}
          className={
            inline
              ? "min-h-14 w-full rounded-lg border border-line-strong bg-surface pl-12 pr-16 text-[17px] text-ink placeholder:text-it focus:border-pine-ink focus:outline-none focus:ring-2 focus:ring-pine/15 [&::-webkit-search-cancel-button]:hidden"
              : "min-h-14 min-w-0 flex-1 bg-transparent text-[17px] outline-none placeholder:text-it [&::-webkit-search-cancel-button]:hidden"
          }
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="search"
        />
        {inline ? <kbd className="num pointer-events-none absolute right-4 top-1/2 hidden -translate-y-1/2 rounded border border-line px-1.5 text-[12px] text-it md:block">⌘K</kbd> : null}
        {!inline ? (
          <>
            <button type="button" onClick={onEscape} className="shrink-0 rounded-full px-3 py-1 text-[13px] text-ink-2 hover:bg-sunk sm:hidden">
              <T k="common.cancel" variant="compact" />
            </button>
            <kbd className="hidden shrink-0 rounded border border-line px-1.5 text-[11px] text-it sm:block">esc</kbd>
          </>
        ) : null}
      </div>
      {items.length || q.trim() ? results : null}
    </>
  );
}

/** Ricerca globale (⌘K) */
export function SearchPalette({ open, onClose, initialQuery = "" }: { open: boolean; onClose: () => void; initialQuery?: string }) {
  const { tb } = useLang();
  if (typeof document === "undefined") return null;
  return createPortal(
    <AnimatePresence>
      {open ? (
        <div className="fixed inset-0 z-[55] flex items-start justify-center sm:pt-[12vh]">
          <motion.div className="absolute inset-0 bg-[rgba(20,18,15,0.32)]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }} onClick={onClose} />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={tb("search.short")}
            className="pt-safe relative flex h-dvh w-full flex-col bg-paper sm:h-auto sm:max-h-[70vh] sm:max-w-[620px] sm:rounded-lg sm:border sm:border-line"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.16 }}
          >
            <SearchBox initialQuery={initialQuery} onDone={onClose} onEscape={onClose} autoFocus />
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>,
    document.body,
  );
}
