"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Avvio, useDati } from "@/components/ui/Avvio";
import { BadgeApex } from "@/components/ui/BadgeApex";
import { Conferma } from "@/components/ui/Finestra";
import { Icona, type NomeIcona } from "@/components/ui/Icona";
import { Logo } from "@/components/ui/Logo";
import { toast, Toasts } from "@/components/ui/Toast";
import { resetDemo } from "@/lib/repo";
import { daFareOggi } from "@/lib/calcoli";

const VOCI: { href: string; label: string; icona: NomeIcona }[] = [
  { href: "/gestionale", label: "Dashboard", icona: "dashboard" },
  { href: "/gestionale/crm", label: "CRM", icona: "colonne" },
  { href: "/gestionale/iscritti", label: "Iscritti", icona: "persone" },
  { href: "/gestionale/calendario", label: "Calendario", icona: "calendario" },
  { href: "/gestionale/incassi", label: "Incassi", icona: "euro" },
  { href: "/gestionale/impostazioni", label: "Impostazioni", icona: "impostazioni" },
];

const CHIAVE_BARRA = "kinetica-barra-prova";

export function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const dati = useDati();
  const [menu, setMenu] = useState(false);
  const [barra, setBarra] = useState(false);
  const [reset, setReset] = useState(false);
  const visti = useRef<Set<string> | null>(null);

  useEffect(() => {
    setBarra(localStorage.getItem(CHIAVE_BARRA) !== "chiusa");
  }, []);
  useEffect(() => setMenu(false), [path]);

  // Un contatto nuovo dal sito (anche da un'altra scheda) fa comparire un avviso.
  useEffect(() => {
    if (!dati) return;
    const ids = new Set(dati.lead.map((l) => l.id));
    if (visti.current) {
      const nuovi = dati.lead.filter((l) => !visti.current!.has(l.id) && l.fonte === "Sito web");
      for (const l of nuovi) toast(`Nuovo contatto dal sito: ${l.nome}`, "info", path.startsWith("/gestionale/crm") ? undefined : { label: "Apri il CRM", fn: () => router.push("/gestionale/crm") });
    }
    visti.current = ids;
  }, [dati, path, router]);

  const daRichiamare = dati ? daFareOggi(dati).lead.length : 0;
  const chiudiBarra = () => {
    localStorage.setItem(CHIAVE_BARRA, "chiusa");
    setBarra(false);
  };

  const nav = (
    <nav aria-label="Gestionale">
      <ul className="grid gap-1">
        {VOCI.map((v) => {
          const attivo = v.href === "/gestionale" ? path === v.href : path.startsWith(v.href);
          return (
            <li key={v.href}>
              <Link
                href={v.href}
                aria-current={attivo ? "page" : undefined}
                className={`group flex min-h-[44px] items-center gap-3 rounded-[var(--radius-s)] px-3 text-[0.95rem] font-medium transition-colors ${attivo ? "bg-grafite text-gesso" : "text-grafite-2 hover:bg-grafite/5 hover:text-grafite"}`}
              >
                <Icona nome={v.icona} size={20} />
                <span className="gestionale-etichetta">{v.label}</span>
                {v.href === "/gestionale/crm" && daRichiamare > 0 && (
                  <span className={`num ml-auto rounded-full px-2 text-[0.75rem] font-semibold leading-5 ${attivo ? "bg-arancio text-grafite" : "bg-arancio text-grafite"}`} aria-label={`${daRichiamare} da richiamare oggi`}>
                    {daRichiamare}
                  </span>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );

  return (
    <div className="gestionale min-h-dvh bg-gesso">
      <Avvio />
      <a href="#contenuto" className="salta">
        Vai al contenuto
      </a>

      {/* Sidebar desktop e tablet */}
      <aside className="gestionale-sidebar fixed inset-y-0 left-0 z-40 hidden flex-col border-r border-linea bg-carta md:flex">
        <div className="flex h-16 items-center px-5">
          <Link href="/gestionale" className="text-[1.15rem]" aria-label="Kinetica, dashboard">
            <Logo />
          </Link>
        </div>
        <div className="scorri-sottile flex flex-1 flex-col overflow-y-auto px-3 pb-4">
          <p className="occhiello gestionale-etichetta px-3 pb-2 pt-3 text-grafite-3">Studio</p>
          {nav}
          <div className="mt-auto grid gap-3 pt-6">
            <button className="btn btn-s btn-quieto justify-start" onClick={() => setReset(true)}>
              <Icona nome="ricomincia" size={18} /> <span className="gestionale-etichetta">Reset demo</span>
            </button>
            <div className="gestionale-etichetta">
              <BadgeApex variante="sidebar" />
            </div>
          </div>
        </div>
      </aside>

      {/* Barra in alto su telefono */}
      <header className="sticky top-0 z-40 flex h-14 items-center gap-2 border-b border-linea bg-carta px-3 md:hidden">
        <button className="btn btn-quieto btn-tondo" aria-expanded={menu} aria-controls="menu-gestionale" onClick={() => setMenu((m) => !m)} aria-label={menu ? "Chiudi il menu" : "Apri il menu"}>
          <Icona nome={menu ? "chiudi" : "menu"} />
        </button>
        <Logo className="text-[1.05rem]" />
        <span className="ml-auto text-[0.78rem] font-semibold text-grafite-2">Demo</span>
      </header>
      {menu && (
        <div id="menu-gestionale" className="fixed inset-x-0 top-14 z-40 border-b border-linea bg-carta p-3 shadow-[var(--ombra-m)] md:hidden">
          {nav}
          <div className="mt-3 grid gap-3 border-t border-linea pt-3">
            <button className="btn btn-s btn-quieto justify-start" onClick={() => setReset(true)}>
              <Icona nome="ricomincia" size={18} /> Reset demo
            </button>
            <BadgeApex variante="sidebar" />
          </div>
        </div>
      )}

      <div className="gestionale-corpo">
        {barra && (
          <div className="flex items-center gap-3 border-b border-cobalto/20 bg-cobalto-velo px-4 py-2 text-[0.88rem] md:px-8">
            <span className="punto-vivo shrink-0" aria-hidden="true" />
            <p className="min-w-0 flex-1">
              <strong className="font-semibold">Prova:</strong> compila la prova gratuita sul sito e guarda il contatto arrivare qui.{" "}
              <a href="/#prova" target="_blank" rel="noopener" className="font-semibold text-cobalto underline underline-offset-2">
                Apri il sito in un&apos;altra scheda
              </a>
            </p>
            <button className="btn btn-s btn-quieto btn-tondo shrink-0" onClick={chiudiBarra} aria-label="Chiudi il suggerimento">
              <Icona nome="chiudi" size={16} />
            </button>
          </div>
        )}
        <main id="contenuto" className="mx-auto max-w-[1480px] px-4 pb-16 pt-6 md:px-8">
          {dati ? children : <Caricamento />}
        </main>
      </div>

      <Conferma
        aperta={reset}
        titolo="Ripristinare la demo?"
        testo="Tornano i dati iniziali: lead, iscritti, prenotazioni e incassi. Le modifiche fatte finora (anche dall'area clienti e dal sito) si perdono."
        conferma="Ripristina i dati"
        onAnnulla={() => setReset(false)}
        onConferma={() => {
          resetDemo();
          setReset(false);
          toast("Demo ripristinata: dati iniziali di nuovo al loro posto.");
        }}
      />
      <Toasts />
    </div>
  );
}

function Caricamento() {
  return (
    <div className="grid gap-4" aria-busy="true" aria-label="Caricamento">
      <div className="h-8 w-48 animate-pulse rounded bg-linea" />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        {Array.from({ length: 5 }, (_, i) => (
          <div key={i} className="h-32 animate-pulse rounded-[var(--radius-m)] bg-linea" />
        ))}
      </div>
    </div>
  );
}

/** Intestazione di pagina del gestionale. */
export function Testata({ titolo, sotto, azioni }: { titolo: string; sotto?: React.ReactNode; azioni?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="titolo-m text-[1.9rem] md:text-[2.2rem]">{titolo}</h1>
        {sotto && <p className="mt-1 text-grafite-2">{sotto}</p>}
      </div>
      {azioni && <div className="flex flex-wrap items-center gap-2">{azioni}</div>}
    </div>
  );
}
