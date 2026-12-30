"use client";

import { Ellipsis, Keyboard, LogOut, Plus, Search, X } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AvatarAgente } from "@/components/ui/Avatar";
import { Toasts } from "@/components/ui/Toast";
import { getAgent } from "@/lib/repo";
import { useDati, useStore } from "@/lib/store";
import { useUI } from "@/lib/ui";
import { BadgeApex } from "./BadgeApex";
import { Caricamento } from "./Caricamento";
import { Marchio } from "./Logo";
import { VOCI, VOCI_MOBILE } from "./navigazione";
import { Ricerca } from "./Ricerca";
import { Aiuto } from "./Aiuto";
import { Drawer } from "./Drawer";
import { NuovoContatto } from "@/components/contatti/NuovoContatto";

const staScrivendo = (e: KeyboardEvent) => {
  const t = e.target as HTMLElement | null;
  return !!t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT" || t.isContentEditable);
};

/** Scorciatoie globali. "G" poi una lettera va a una sezione (G P = pipeline). */
function useScorciatoie() {
  const router = useRouter();
  const attesaG = useRef(0);
  useEffect(() => {
    const giu = (e: KeyboardEvent) => {
      const ui = useUI.getState();
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        ui.set({ ricerca: !ui.ricerca });
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey || staScrivendo(e)) return;
      if (document.querySelector('[role="dialog"][aria-modal="true"]')) return;
      const k = e.key.toLowerCase();
      if (Date.now() - attesaG.current < 1200) {
        attesaG.current = 0;
        const voce = VOCI.find((v) => v.tasto.toLowerCase() === k);
        if (voce) {
          e.preventDefault();
          router.push(voce.href);
        }
        return;
      }
      if (k === "g") attesaG.current = Date.now();
      else if (e.key === "/") { e.preventDefault(); ui.set({ ricerca: true }); }
      else if (e.key === "?") { e.preventDefault(); ui.set({ aiuto: true }); }
      else if (k === "n") { e.preventDefault(); ui.set({ nuovoContatto: true }); }
      else if (k === "i") { e.preventDefault(); router.push("/immobili/nuovo"); }
      else if (e.key === "Escape" && ui.schede.length) ui.chiudi();
    };
    window.addEventListener("keydown", giu);
    return () => window.removeEventListener("keydown", giu);
  }, [router]);
}

function Sidebar() {
  const path = usePathname();
  const d = useDati();
  const { agente, esci, set } = useUI();
  const router = useRouter();
  if (!d || !agente) return null;
  const a = getAgent(d, agente);
  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-[var(--sidebar)] flex-col border-r border-linea bg-nebbia md:flex" aria-label="Menu principale">
      <div className="px-5 pb-5 pt-5">
        <Marchio />
      </div>
      <div className="px-3">
        <button onClick={() => set({ ricerca: true })} className="flex min-h-11 w-full items-center gap-2 rounded-[var(--radius-s)] border border-linea-forte bg-bianco px-3 text-left text-sm text-carbone-2 transition-colors hover:border-carbone-3 hover:text-carbone">
          <Search size={17} aria-hidden />
          <span className="flex-1">Cerca</span>
          <span className="kbd">⌘K</span>
        </button>
      </div>
      <nav className="mt-4 flex-1 px-3">
        <ul className="space-y-0.5">
          {VOCI.map((v) => {
            const attiva = path.startsWith(v.href);
            const I = v.icona;
            return (
              <li key={v.href}>
                <Link
                  href={v.href}
                  aria-current={attiva ? "page" : undefined}
                  className={`group relative flex min-h-11 items-center gap-3 rounded-[var(--radius-s)] px-3 text-base transition-colors ${attiva ? "bg-carbone font-semibold text-white" : "font-medium text-carbone hover:bg-nebbia-scura"}`}
                >
                  <I size={19} strokeWidth={attiva ? 2.2 : 1.9} aria-hidden />
                  <span className="flex-1">{v.label}</span>
                  <span className={`hidden text-xs font-semibold opacity-0 transition-opacity group-hover:opacity-100 lg:inline ${attiva ? "text-white" : "text-carbone-3"}`} aria-hidden>G {v.tasto}</span>
                </Link>
              </li>
            );
          })}
        </ul>
        <div className="mt-5 space-y-1 border-t border-linea-forte pt-4">
          <button className="btn btn-vuoto w-full justify-start" onClick={() => set({ nuovoContatto: true })}>
            <Plus size={16} /> Nuovo contatto <span className="kbd ml-auto">N</span>
          </button>
          <button className="btn btn-vuoto w-full justify-start" onClick={() => router.push("/immobili/nuovo")}>
            <Plus size={16} /> Nuovo immobile <span className="kbd ml-auto">I</span>
          </button>
        </div>
      </nav>
      <div className="border-t border-linea-forte px-3 py-3">
        <div className="flex items-center gap-2.5 px-2 py-1">
          <AvatarAgente agente={a} size={38} />
          <div className="min-w-0 flex-1 leading-tight">
            <p className="truncate text-sm font-semibold">{a.nome} {a.cognome}</p>
            <p className="truncate text-xs text-carbone-2">{a.ruolo}</p>
          </div>
          <button className="btn btn-vuoto btn-s btn-icona" onClick={() => { esci(); router.push("/"); }} aria-label="Cambia agente" title="Cambia agente">
            <LogOut size={16} />
          </button>
        </div>
        <div className="mt-1 flex items-center justify-between">
          <BadgeApex />
          <button className="btn btn-vuoto btn-s btn-icona" onClick={() => set({ aiuto: true })} aria-label="Scorciatoie da tastiera" title="Scorciatoie (?)">
            <Keyboard size={16} />
          </button>
        </div>
      </div>
    </aside>
  );
}

function TabBar() {
  const path = usePathname();
  const [altro, setAltro] = useState(false);
  const { set, esci } = useUI();
  const router = useRouter();
  const voci = VOCI.filter((v) => VOCI_MOBILE.includes(v.href));
  const altre = VOCI.filter((v) => !VOCI_MOBILE.includes(v.href));
  const inAltro = altre.some((v) => path.startsWith(v.href));
  return (
    <>
      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-linea-forte bg-bianco pb-[env(safe-area-inset-bottom)] md:hidden" aria-label="Menu principale">
        <ul className="grid grid-cols-5">
          {voci.map((v) => {
            const attiva = path.startsWith(v.href);
            const I = v.icona;
            return (
              <li key={v.href}>
                <Link href={v.href} aria-current={attiva ? "page" : undefined} className={`relative flex min-h-[62px] flex-col items-center justify-center gap-1 text-xs ${attiva ? "font-bold text-carbone" : "font-medium text-carbone-2"}`}>
                  {attiva && <span className="absolute inset-x-4 top-0 h-[3px] rounded-b bg-cobalto" aria-hidden />}
                  <I size={22} strokeWidth={attiva ? 2.3 : 1.8} className={attiva ? "text-cobalto" : undefined} aria-hidden />
                  {v.label}
                </Link>
              </li>
            );
          })}
          <li>
            <button onClick={() => setAltro(true)} aria-expanded={altro} className={`relative flex min-h-[62px] w-full flex-col items-center justify-center gap-1 text-xs ${inAltro ? "font-bold text-carbone" : "font-medium text-carbone-2"}`}>
              {inAltro && <span className="absolute inset-x-4 top-0 h-[3px] rounded-b bg-cobalto" aria-hidden />}
              <Ellipsis size={22} className={inAltro ? "text-cobalto" : undefined} aria-hidden />
              Altro
            </button>
          </li>
        </ul>
      </nav>
      <AnimatePresence>
        {altro && (
          <div className="fixed inset-0 z-50 md:hidden" role="dialog" aria-modal="true" aria-label="Altre sezioni">
            <motion.div className="absolute inset-0 bg-carbone/35" onClick={() => setAltro(false)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }} />
            <motion.div initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 30, opacity: 0 }} transition={{ duration: 0.2 }} className="absolute inset-x-0 bottom-0 rounded-t-[var(--radius-l)] bg-bianco px-4 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-3 shadow-[var(--ombra-l)]">
              <div className="mb-2 flex items-center justify-between">
                <p className="display text-lg">Altre sezioni</p>
                <button className="btn btn-vuoto btn-icona" onClick={() => setAltro(false)} aria-label="Chiudi"><X size={18} /></button>
              </div>
              <ul className="grid grid-cols-3 gap-2">
                {altre.map((v) => {
                  const I = v.icona;
                  return (
                    <li key={v.href}>
                      <Link href={v.href} onClick={() => setAltro(false)} className="flex min-h-20 flex-col items-center justify-center gap-1.5 rounded-[var(--radius-m)] border border-linea-forte text-sm font-semibold">
                        <I size={22} aria-hidden /> {v.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <button className="btn btn-azione" onClick={() => { setAltro(false); set({ nuovoContatto: true }); }}><Plus size={16} /> Contatto</button>
                <button className="btn btn-linea" onClick={() => { setAltro(false); router.push("/immobili/nuovo"); }}><Plus size={16} /> Immobile</button>
              </div>
              <div className="mt-3 flex items-center justify-between border-t border-linea pt-2">
                <BadgeApex />
                <button className="btn btn-vuoto btn-s" onClick={() => { esci(); router.push("/"); }}><LogOut size={15} /> Cambia agente</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}

export function Shell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { pronto, agente, inizializza, set } = useUI();
  const d = useDati();
  useEffect(() => {
    inizializza();
    useStore.getState().carica();
  }, [inizializza]);
  useEffect(() => {
    if (pronto && !agente) router.replace("/");
  }, [pronto, agente, router]);
  useScorciatoie();

  if (!pronto || !agente || !d) return <Caricamento />;
  return (
    <div className="min-h-dvh">
      <a href="#contenuto" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[100] focus:rounded focus:bg-bianco focus:px-3 focus:py-2">Vai al contenuto</a>
      <Sidebar />
      <header className="sticky top-0 z-20 flex items-center justify-between border-b border-linea bg-bianco px-4 py-2 md:hidden">
        <Marchio />
        <button className="btn btn-vuoto btn-icona" onClick={() => set({ ricerca: true })} aria-label="Cerca"><Search size={20} /></button>
      </header>
      <main id="contenuto" className="pb-[calc(80px+env(safe-area-inset-bottom))] md:pb-0 md:pl-[var(--sidebar)]">
        {children}
      </main>
      <TabBar />
      <Drawer />
      <Ricerca />
      <Aiuto />
      <NuovoContatto />
      <Toasts />
    </div>
  );
}
