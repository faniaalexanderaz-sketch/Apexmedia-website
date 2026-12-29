"use client";
import { BookOpen, Cake, CalendarClock, ChartColumn, Gift, House, LogOut, Menu, MessageCircle, Plus, Search, Settings, UsersRound, CalendarDays } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { LangProvider, useLang } from "@/components/i18n/LangProvider";
import { T } from "@/components/i18n/T";
import { ConfirmProvider } from "@/components/ui/Confirm";
import { ToastProvider } from "@/components/ui/Toast";
import { authClient } from "@/lib/auth-client";
import type { RefData } from "@/lib/server/queries";
import type { SessionUser } from "@/lib/server/session";
import { ClientFormSheet } from "@/components/clients/ClientFormSheet";
import { VisitSheet } from "@/components/visits/VisitSheet";
import { VoucherSheet } from "@/components/vouchers/VoucherSheet";
import { AddBirthdaySheet } from "@/components/birthdays/AddBirthdaySheet";
import { AppointmentSheet } from "@/components/appointments/AppointmentSheet";
import { MoreSheet, QuickAddSheet, type QuickAction } from "./QuickAdd";
import { AppContext, type AppCtx, type AppointmentLite } from "./AppContext";
import { LangSwitch } from "./LangSwitch";
import { SearchPalette } from "./SearchPalette";
import { ServiceWorker } from "./ServiceWorker";

type NavItem = { href: string; k: string; short: string; icon: typeof House; money?: boolean };
const NAV: NavItem[] = [
  { href: "/", k: "nav.home", short: "nav.short.home", icon: House },
  { href: "/appuntamenti", k: "nav.appointments", short: "nav.short.appointments", icon: CalendarClock },
  { href: "/clienti", k: "nav.clients", short: "nav.short.clients", icon: UsersRound },
  { href: "/messaggi", k: "nav.messages", short: "nav.short.messages", icon: MessageCircle },
  { href: "/compleanni", k: "nav.birthdays", short: "nav.short.birthdays", icon: Cake },
  { href: "/visite", k: "nav.visits", short: "nav.short.visits", icon: CalendarDays },
  { href: "/buoni", k: "nav.vouchers", short: "nav.short.vouchers", icon: Gift },
  { href: "/statistiche", k: "nav.stats", short: "nav.short.stats", icon: ChartColumn, money: true },
  { href: "/guida", k: "nav.guide", short: "nav.short.guide", icon: BookOpen },
];
/** Barra in basso sul telefono: Home, Appuntamenti, il tasto +, Clienti, Altro */
const TAB_LEFT = ["/", "/appuntamenti"];
const TAB_RIGHT = ["/clienti"];
const IN_MORE = ["/messaggi", "/compleanni", "/visite", "/buoni", "/statistiche", "/guida", "/impostazioni"];

export function AppShell({ user, refData, demo, children }: { user: SessionUser; refData: RefData; demo: boolean; children: ReactNode }) {
  return (
    <LangProvider initial={user.langMode}>
      <ToastProvider>
        <ConfirmProvider>
          <Shell user={user} refData={refData} demo={demo}>
            {children}
          </Shell>
        </ConfirmProvider>
      </ToastProvider>
    </LangProvider>
  );
}

function isActive(path: string, href: string) {
  return href === "/" ? path === "/" : path === href || path.startsWith(href + "/");
}

function Shell({ user, refData, demo, children }: { user: SessionUser; refData: RefData; demo: boolean; children: ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const { tb } = useLang();
  const [visit, setVisit] = useState<{ open: boolean; clientId?: string; status?: "completata" | "no_show"; appointment?: { id: string; treatmentId: string | null; staffId: string | null }; key: number }>({ open: false, key: 0 });
  const [appt, setAppt] = useState<{ open: boolean; clientId?: string; appointment?: AppointmentLite; key: number }>({ open: false, key: 0 });
  const [newClient, setNewClient] = useState<{ open: boolean; phone?: string; name?: string; onCreated?: (id: string, name: string) => void; key: number }>({ open: false, key: 0 });
  const [search, setSearch] = useState(false);
  const [quick, setQuick] = useState(false);
  const [more, setMore] = useState(false);
  const [extra, setExtra] = useState<{ kind: "birthday" | "voucher" | null; key: number }>({ kind: null, key: 0 });
  const [searchQ, setSearchQ] = useState("");
  const canSeeMoney = user.role !== "operatrice";
  const nav = NAV.filter((n) => !n.money || canSeeMoney);

  const openVisit = useCallback<AppCtx["openVisit"]>((o) => setVisit((v) => ({ open: true, clientId: o?.clientId, status: o?.status, appointment: o?.appointment, key: v.key + 1 })), []);
  const openAppointment = useCallback<AppCtx["openAppointment"]>((o) => setAppt((v) => ({ open: true, clientId: o?.clientId, appointment: o?.appointment, key: v.key + 1 })), []);
  const openNewClient = useCallback<AppCtx["openNewClient"]>((o) => setNewClient((v) => ({ open: true, phone: o?.phone, name: o?.name, onCreated: o?.onCreated, key: v.key + 1 })), []);
  const openSearch = useCallback((q?: string) => {
    setSearchQ(q ?? "");
    setSearch(true);
  }, []);

  // Scorciatoie su Mac: ⌘K cerca, ⌘N nuovo cliente, ⌘R registra visita
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!(e.metaKey || e.ctrlKey) || e.altKey || e.shiftKey) return;
      const k = e.key.toLowerCase();
      if (k === "k") {
        e.preventDefault();
        openSearch();
      } else if (k === "n") {
        e.preventDefault();
        openNewClient();
      } else if (k === "r") {
        e.preventDefault();
        openVisit();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openNewClient, openVisit, openSearch]);

  const ctx = useMemo<AppCtx>(
    () => ({ user, ref: refData, demo, canSeeMoney, openVisit, openAppointment, openNewClient, openSearch }),
    [user, refData, demo, canSeeMoney, openVisit, openAppointment, openNewClient, openSearch],
  );

  const pick = (a: QuickAction) => {
    if (a === "appointment") openAppointment();
    else if (a === "visit") openVisit();
    else if (a === "client") openNewClient();
    else setExtra((x) => ({ kind: a, key: x.key + 1 }));
  };

  const logout = async () => {
    await authClient.signOut();
    router.replace("/login");
    router.refresh();
  };

  return (
    <AppContext.Provider value={ctx}>
      <ServiceWorker />
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[80] focus:rounded-md focus:bg-surface focus:px-3 focus:py-2">
        <T k="common.skipToContent" variant="compact" />
      </a>
      <div className="min-h-dvh lg:pl-[236px]">
        {/* Barra laterale (Mac) */}
        <aside className="fixed inset-y-0 left-0 z-30 hidden w-[236px] flex-col border-r border-line bg-paper lg:flex" aria-label={tb("nav.main")}>
          <div className="px-5 pb-4 pt-6">
            <Link href="/" className="block leading-tight">
              <span className="block text-[17px] font-semibold tracking-tight">Essenza d&apos;Oriente</span>
              <span lang="zh-CN" className="mt-0.5 block text-[12px] tracking-[0.2em] text-brass-ink">东方之心养生馆</span>
            </Link>
          </div>
          <div className="px-3 pb-3">
            <button type="button" onClick={() => setQuick(true)} className="on-pine flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-pine px-4 text-on-pine transition-colors hover:bg-[color-mix(in_srgb,var(--pine)_88%,white)]">
              <Plus size={19} strokeWidth={1.8} aria-hidden="true" />
              <T k="quick.button" className="text-[15px] font-medium" />
            </button>
          </div>
          <nav className="flex-1 overflow-y-auto px-3" aria-label={tb("nav.main")}>
            <ul className="space-y-0.5">
              {nav.map((n) => {
                const active = isActive(path, n.href);
                const Icon = n.icon;
                return (
                  <li key={n.href}>
                    <Link
                      href={n.href}
                      aria-current={active ? "page" : undefined}
                      className={`group relative flex min-h-12 items-center gap-3 rounded-full px-4 py-2 transition-colors duration-150 ${active ? "bg-pine-soft text-pine-ink" : "text-ink-2 hover:bg-sunk hover:text-ink"}`}
                    >
                                            <Icon size={19} strokeWidth={1.5} aria-hidden="true" className="shrink-0" />
                      <span className="flex min-w-0 flex-col items-start"><T k={n.k} className="text-[15px] font-medium" /></span>
                    </Link>
                  </li>
                );
              })}
            </ul>
            <button
              type="button"
              onClick={() => openSearch()}
              className="mt-4 flex min-h-10 w-full items-center gap-3 rounded-full border border-line px-3 text-left text-[13px] text-ink-2 transition-colors hover:border-line-strong hover:text-ink"
            >
              <Search size={16} strokeWidth={1.5} aria-hidden="true" />
              <T k="search.short" variant="compact" className="flex-1" />
              <kbd className="num rounded-full border border-line px-2 text-[11px] text-it">⌘K</kbd>
            </button>
          </nav>
          <div className="space-y-3 border-t border-line px-4 py-4">
            <LangSwitch className="w-full" />
            <div className="flex items-center gap-1">
              <Link
                href="/impostazioni"
                aria-current={isActive(path, "/impostazioni") ? "page" : undefined}
                className={`flex min-h-11 flex-1 items-center gap-2.5 rounded-full px-3 text-[14px] transition-colors ${isActive(path, "/impostazioni") ? "bg-pine-soft text-pine-ink" : "text-ink-2 hover:bg-sunk hover:text-ink"}`}
              >
                <Settings size={18} strokeWidth={1.5} aria-hidden="true" />
                <span className="flex flex-col items-start"><T k="nav.settings" /></span>
              </Link>
              <button type="button" onClick={logout} className="inline-flex size-11 items-center justify-center rounded-full text-ink-2 hover:bg-sunk hover:text-ink" aria-label={tb("auth.logout")} title={tb("auth.logout")}>
                <LogOut size={18} strokeWidth={1.5} />
              </button>
            </div>
            <p className="truncate px-2 text-[12px] text-it">
              {user.name} · <T k={`roles.${user.role}`} variant="compact" />
            </p>
          </div>
        </aside>

        {/* Barra in alto (iPhone) */}
        <header className="pt-safe sticky top-0 z-30 border-b border-line bg-paper/95 backdrop-blur-[2px] lg:hidden">
          <div className="flex h-14 items-center justify-between gap-2 px-4">
            <Link href="/" className="min-w-0 leading-tight">
              <span className="block truncate text-[16px] font-semibold tracking-tight">Essenza d&apos;Oriente</span>
            </Link>
            <div className="flex items-center">
              <button type="button" onClick={() => openSearch()} className="inline-flex size-11 items-center justify-center rounded-full text-ink-2" aria-label={tb("search.short")}>
                <Search size={20} strokeWidth={1.5} />
              </button>
              <Link href="/impostazioni" className="inline-flex size-11 items-center justify-center rounded-full text-ink-2" aria-label={tb("nav.settings")}>
                <Settings size={20} strokeWidth={1.5} />
              </Link>
            </div>
          </div>
        </header>

        {demo ? (
          <div className="border-b border-line bg-brass-soft px-4 py-1.5 text-center text-[12.5px] text-brass-ink lg:px-8">
            <T k="common.demoBanner" variant="inline" />
          </div>
        ) : null}

        <main id="main" className="mx-auto w-full max-w-[1240px] px-4 pb-[calc(88px+env(safe-area-inset-bottom))] pt-5 md:px-8 lg:pb-12 lg:pt-8">
          {children}
        </main>

        {/* Tab bar (iPhone): Home, Appuntamenti, +, Clienti, Altro */}
        <nav className="pb-safe fixed inset-x-0 bottom-0 z-30 border-t border-line bg-paper lg:hidden" aria-label={tb("nav.main")}>
          <ul className="flex items-stretch">
            {TAB_LEFT.map((h) => <TabLink key={h} item={NAV.find((n) => n.href === h)!} active={isActive(path, h)} />)}
            <li className="flex flex-1 items-center justify-center">
              <button type="button" onClick={() => setQuick(true)} aria-label={tb("quick.button")} className="on-pine -mt-5 inline-flex size-14 items-center justify-center rounded-full border-4 border-paper bg-pine text-on-pine shadow-[0_4px_14px_rgba(31,61,46,0.28)]">
                <Plus size={26} strokeWidth={2} />
              </button>
            </li>
            {TAB_RIGHT.map((h) => <TabLink key={h} item={NAV.find((n) => n.href === h)!} active={isActive(path, h)} />)}
            <li className="flex-1">
              <button
                type="button"
                onClick={() => setMore(true)}
                className={`flex min-h-14 w-full flex-col items-center justify-center gap-0.5 px-1 pt-1.5 ${IN_MORE.some((h) => isActive(path, h)) ? "text-pine-ink" : "text-ink-2"}`}
              >
                <Menu size={22} strokeWidth={1.5} aria-hidden="true" />
                <T k="nav.more" variant="compact" className="max-w-full truncate text-[11px] font-medium leading-tight" />
              </button>
            </li>
          </ul>
        </nav>
      </div>

      <SearchPalette open={search} initialQuery={searchQ} onClose={() => setSearch(false)} />
      <QuickAddSheet open={quick} onClose={() => setQuick(false)} onPick={pick} canImport={canSeeMoney} />
      <MoreSheet open={more} onClose={() => setMore(false)} canSeeMoney={canSeeMoney} onLogout={logout} />
      {extra.kind === "birthday" ? <AddBirthdaySheet key={`b${extra.key}`} open onClose={() => setExtra((x) => ({ ...x, kind: null }))} /> : null}
      {extra.kind === "voucher" ? <VoucherSheet key={`g${extra.key}`} open onClose={() => setExtra((x) => ({ ...x, kind: null }))} /> : null}
      <VisitSheet key={`v${visit.key}`} open={visit.open} initialClientId={visit.clientId} initialStatus={visit.status} appointment={visit.appointment} onClose={() => setVisit((v) => ({ ...v, open: false }))} />
      {appt.key > 0 ? <AppointmentSheet key={`a${appt.key}`} open={appt.open} initialClientId={appt.clientId} appointment={appt.appointment} onClose={() => setAppt((v) => ({ ...v, open: false }))} /> : null}
      <ClientFormSheet
        key={`c${newClient.key}`}
        open={newClient.open}
        initialPhone={newClient.phone}
        initialName={newClient.name}
        onClose={() => setNewClient((v) => ({ ...v, open: false }))}
        onSaved={(id, name) => {
          setNewClient((v) => ({ ...v, open: false }));
          if (newClient.onCreated) newClient.onCreated(id, name);
          else router.push(`/clienti/${id}`);
        }}
      />
    </AppContext.Provider>
  );
}

function TabLink({ item, active }: { item: NavItem; active: boolean }) {
  const Icon = item.icon;
  return (
    <li className="flex-1">
      <Link href={item.href} aria-current={active ? "page" : undefined} className={`flex min-h-14 flex-col items-center justify-center gap-0.5 px-1 pt-1.5 ${active ? "text-pine-ink" : "text-ink-2"}`}>
        <Icon size={22} strokeWidth={active ? 1.9 : 1.5} aria-hidden="true" />
        <T k={item.short} variant="compact" className="max-w-full truncate text-[11px] font-medium leading-tight" />
      </Link>
    </li>
  );
}
