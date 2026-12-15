"use client";

import { ChartLineUp, Receipt, CashRegister, AddressBook, Package, LockKey, GearSix, SignOut, DotsThreeOutline, ArrowSquareOut } from "@phosphor-icons/react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { useAvvio } from "./Avvio";
import { Logotipo, Marchio } from "@/components/ui/Logo";
import { Modale } from "@/components/ui/Modale";
import { useBanco, useDati, useRuolo } from "@/lib/store";

type Voce = { href: string; nome: string; Icona: typeof Receipt; solo?: "titolare" };
const VOCI: Voce[] = [
  { href: "/cassa", nome: "Cassa", Icona: CashRegister },
  { href: "/fatture", nome: "Fatture", Icona: Receipt, solo: "titolare" },
  { href: "/clienti", nome: "Clienti", Icona: AddressBook, solo: "titolare" },
  { href: "/articoli", nome: "Articoli", Icona: Package, solo: "titolare" },
  { href: "/conti", nome: "Conti", Icona: ChartLineUp, solo: "titolare" },
  { href: "/chiusura", nome: "Chiusura", Icona: LockKey, solo: "titolare" },
  { href: "/impostazioni", nome: "Impostazioni", Icona: GearSix, solo: "titolare" },
];
const TAB = ["/cassa", "/fatture", "/conti", "/clienti"];

export function Guscio({ children }: { children: ReactNode }) {
  const pronto = useAvvio();
  const ruolo = useRuolo();
  const dati = useDati();
  const percorso = usePathname();
  const router = useRouter();
  const [apex, setApex] = useState(false);
  const [altro, setAltro] = useState(false);
  const inCassa = percorso.startsWith("/cassa");

  useEffect(() => {
    if (!pronto) return;
    if (!ruolo) router.replace("/");
    else if (ruolo === "commessa" && !inCassa) router.replace("/cassa");
  }, [pronto, ruolo, inCassa, router]);

  if (!pronto || !ruolo || !dati || (ruolo === "commessa" && !inCassa)) {
    return <div className="grid min-h-dvh place-items-center text-grafite" aria-busy>Apro il banco…</div>;
  }

  const voci = VOCI.filter((v) => !v.solo || ruolo === "titolare");
  const attiva = (href: string) => percorso === href || percorso.startsWith(href + "/");
  const esci = () => {
    useBanco.getState().esci();
    router.replace("/");
  };
  const compatta = inCassa; // in cassa il menu diventa una barra di sole icone: lo spazio serve al banco

  return (
    <div className="min-h-dvh md:flex">
      <a href="#contenuto" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-m focus:bg-bianco focus:px-3 focus:py-2">
        Vai al contenuto
      </a>
      {/* Menu laterale (tablet e desktop) */}
      <nav aria-label="Menu principale" className={`margine-registro non-stampare sticky top-0 hidden h-dvh shrink-0 flex-col bg-carta-2 md:flex ${compatta ? "w-[84px] items-center px-2" : "w-[228px] px-3"} py-4`}>
        <Link href="/cassa" className={`mb-6 flex items-center rounded-m ${compatta ? "justify-center" : "px-2"}`} aria-label="Banco, vai alla cassa">
          {compatta ? <Marchio size={36} /> : <Logotipo />}
        </Link>
        <ul className="flex w-full flex-col gap-1">
          {voci.map(({ href, nome, Icona }) => (
            <li key={href}>
              <Link
                href={href}
                aria-current={attiva(href) ? "page" : undefined}
                className={`flex items-center rounded-m font-medium transition-colors ${compatta ? "h-14 flex-col justify-center gap-0.5 text-[10.5px] tracking-[-0.01em]" : "h-11 gap-3 px-3 text-[14.5px]"} ${
                  attiva(href) ? "bg-inchiostro text-bianco" : "text-nero hover:bg-carta-3"
                }`}
              >
                <Icona size={compatta ? 22 : 20} weight={attiva(href) ? "fill" : "regular"} />
                {nome}
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-auto flex w-full flex-col gap-2">
          <div className={`rounded-m bg-carta ring-1 ring-riga ${compatta ? "px-0.5 py-2 text-center text-[11px]" : "px-3 py-2.5 text-[12.5px]"}`}>
            <span className="occhiello block !text-[10px]">{compatta ? "Utente" : "Al banco"}</span>
            <span className="font-medium capitalize text-nero">{ruolo}</span>
          </div>
          <button onClick={esci} className={`flex h-11 items-center rounded-m text-[13.5px] text-grafite hover:bg-carta-3 ${compatta ? "justify-center" : "gap-2.5 px-3"}`} aria-label="Esci">
            <SignOut size={19} />
            {!compatta && "Esci"}
          </button>
          <button onClick={() => setApex(true)} className={`rounded-m border border-dashed border-bordeaux/50 text-bordeaux hover:bg-bordeaux-velo ${compatta ? "px-1 py-2 text-[10.5px] leading-tight" : "px-3 py-2 text-left text-[12.5px]"}`}>
            Demo · Apex Media
          </button>
        </div>
      </nav>

      {/* Barra in alto sul telefono */}
      <header className="non-stampare sticky top-0 z-30 flex h-14 items-center justify-between border-b border-riga bg-carta/95 px-4 backdrop-blur-[2px] md:hidden">
        <Link href="/cassa" aria-label="Banco">
          <Logotipo sotto={false} />
        </Link>
        <button onClick={() => setApex(true)} className="rounded-m border border-dashed border-bordeaux/50 px-2.5 py-1.5 text-[12px] text-bordeaux">
          Demo · Apex Media
        </button>
      </header>

      <main id="contenuto" className={`min-w-0 flex-1 ${inCassa ? "" : "px-4 pb-28 pt-6 md:px-8 md:pb-12 md:pt-8 xl:px-12"}`}>
        {children}
      </main>

      {/* Tab bar in basso sul telefono (solo titolare: la commessa ha solo la cassa) */}
      {ruolo === "titolare" && !inCassa && (
        <nav aria-label="Menu" className="non-stampare fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-riga bg-carta-2 pb-[env(safe-area-inset-bottom)] md:hidden">
          {TAB.map((href) => {
            const v = VOCI.find((x) => x.href === href)!;
            return (
              <Link key={href} href={href} aria-current={attiva(href) ? "page" : undefined} className={`flex h-16 flex-col items-center justify-center gap-0.5 text-[11.5px] font-medium ${attiva(href) ? "text-inchiostro" : "text-grafite"}`}>
                <v.Icona size={24} weight={attiva(href) ? "fill" : "regular"} />
                {v.nome}
              </Link>
            );
          })}
          <button onClick={() => setAltro(true)} className="flex h-16 flex-col items-center justify-center gap-0.5 text-[11.5px] font-medium text-grafite">
            <DotsThreeOutline size={24} />
            Altro
          </button>
        </nav>
      )}

      <Modale aperta={altro} chiudi={() => setAltro(false)} titolo="Altro">
        <ul className="grid gap-1 pb-2">
          {VOCI.filter((v) => !TAB.includes(v.href)).map(({ href, nome, Icona }) => (
            <li key={href}>
              <Link href={href} onClick={() => setAltro(false)} className="flex h-14 items-center gap-3 rounded-m px-3 text-[16px] hover:bg-carta-3">
                <Icona size={22} /> {nome}
              </Link>
            </li>
          ))}
          <li>
            <button onClick={esci} className="flex h-14 w-full items-center gap-3 rounded-m px-3 text-[16px] hover:bg-carta-3">
              <SignOut size={22} /> Esci
            </button>
          </li>
        </ul>
      </Modale>

      <Modale aperta={apex} chiudi={() => setApex(false)} titolo="Demo · Apex Media" larghezza={420}>
        <p className="text-[19px] font-semibold leading-snug tracking-[-0.01em] text-inchiostro">Cassa, fatture e conti in un solo posto, fatto su misura per il tuo negozio.</p>
        <p className="mt-3 text-[14px] text-grafite">Questa è una demo con dati inventati: nessun documento ha valore fiscale.</p>
        <a href="https://infoapex.eu" target="_blank" rel="noopener" className="mt-5 mb-2 inline-flex h-12 items-center gap-2 rounded-m bg-bordeaux px-5 font-medium text-bianco hover:bg-bordeaux-scuro">
          Scopri Apex Media <ArrowSquareOut size={18} />
        </a>
      </Modale>
    </div>
  );
}
