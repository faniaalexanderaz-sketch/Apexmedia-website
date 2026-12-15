"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import {
  ArrowsLeftRight,
  Bell,
  Buildings,
  CreditCard,
  DotsThreeOutline,
  Eye,
  EyeSlash,
  GearSix,
  House,
  HouseLine,
  ListBullets,
  SignOut,
} from "@phosphor-icons/react";
import { NOTIFICHE } from "@data/area";
import { useArea, useAreaCaricata, useConto } from "@/lib/area/store";
import { Monogramma } from "../segno/Logo";
import { Inattivita } from "./Inattivita";

const BASE = "/area-clienti";

export function voci(profilo: "privato" | "impresa") {
  return [
    { href: `${BASE}/home`, nome: "Home", I: House, tab: true },
    { href: `${BASE}/movimenti`, nome: "Movimenti", I: ListBullets, tab: true },
    { href: `${BASE}/bonifico`, nome: "Bonifico", I: ArrowsLeftRight, tab: true },
    { href: `${BASE}/carte`, nome: "Carte", I: CreditCard, tab: true },
    profilo === "privato" ? { href: `${BASE}/mutuo`, nome: "Mutuo", I: HouseLine, tab: false } : { href: `${BASE}/impresa`, nome: "Impresa", I: Buildings, tab: false },
    { href: `${BASE}/notifiche`, nome: "Notifiche", I: Bell, tab: false },
    { href: `${BASE}/impostazioni`, nome: "Impostazioni", I: GearSix, tab: false },
  ];
}

/** Guscio dell'area clienti: barra laterale su computer, tab bar in basso sul telefono, filigrana DEMO ovunque. */
export function Guscio({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const caricata = useAreaCaricata();
  const sessione = useArea((s) => s.sessione);
  const nascondi = useArea((s) => s.nascondi);
  const setNascondi = useArea((s) => s.setNascondi);
  const esci = useArea((s) => s.esci);
  const uscita = useArea((s) => s.uscita);
  const conto = useConto();

  useEffect(() => {
    if (caricata && !sessione) router.replace(uscita ? `${BASE}?uscito=${uscita}` : BASE);
  }, [caricata, sessione, uscita, router]);

  // la tab bar occupa spazio in basso: il badge Apex sale sopra di lei
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const set = () => document.documentElement.style.setProperty("--barra-basso", mq.matches ? "0px" : "4.6rem");
    set();
    mq.addEventListener("change", set);
    return () => {
      mq.removeEventListener("change", set);
      document.documentElement.style.setProperty("--barra-basso", "0px");
    };
  }, []);

  if (!caricata || !sessione || !conto) {
    return <p className="p-10 text-muto">Apertura dell&apos;area clienti…</p>;
  }

  const elenco = voci(sessione.profilo);
  const nonLette = NOTIFICHE[sessione.profilo].filter((n) => !conto.letti.includes(n.id)).length;
  const attivo = (h: string) => path === h || path.startsWith(`${h}/`);
  const altroAttivo = !elenco.filter((v) => v.tab).some((v) => attivo(v.href));

  return (
    <div className="relative min-h-[calc(100dvh-var(--h-banner))] lg:grid lg:grid-cols-[16.5rem_minmax(0,1fr)]">
      <div className="filigrana" aria-hidden="true">
        <span>DEMO</span>
      </div>

      {/* barra laterale (computer) */}
      <aside className="su-notte sticky top-[var(--h-banner)] z-10 hidden h-[calc(100dvh-var(--h-banner))] flex-col bg-notte px-5 py-7 text-avorio lg:flex lg:pb-24">
        <Link href={`${BASE}/home`} className="flex items-center gap-3 px-2">
          <Monogramma className="h-10 w-10 text-avorio" />
          <span className="leading-tight">
            <span className="block font-serif text-[1.15rem]">Credito Cittadella</span>
            <span className="block text-[0.75rem] tracking-[0.08em] text-ottone-chiaro uppercase">Area clienti · demo</span>
          </span>
        </Link>
        <nav aria-label="Area clienti" className="mt-10 flex-1">
          <ul className="space-y-1">
            {elenco.map((v) => (
              <li key={v.href}>
                <Link
                  href={v.href}
                  aria-current={attivo(v.href) ? "page" : undefined}
                  className="flex items-center gap-3 rounded-[4px] px-3 py-2.5 text-[1rem] text-avorio/85 transition-colors hover:bg-notte-2 hover:text-avorio aria-[current=page]:bg-avorio aria-[current=page]:font-semibold aria-[current=page]:text-notte"
                >
                  <v.I size={22} weight="light" aria-hidden />
                  {v.nome}
                  {v.nome === "Notifiche" && nonLette > 0 && (
                    <span className="cifre ml-auto rounded-full bg-ottone px-2 text-[0.8rem] font-semibold text-notte">
                      {nonLette}
                      <span className="sr-only"> non lette</span>
                    </span>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <button
          type="button"
          onClick={() => {
            esci();
          }}
          className="flex items-center gap-3 rounded-[4px] px-3 py-2.5 text-avorio/85 hover:bg-notte-2"
        >
          <SignOut size={22} weight="light" aria-hidden /> Esci
        </button>
      </aside>

      <div className="relative z-[2] min-w-0 overflow-x-clip">
        {/* barra in alto */}
        <div className="sticky top-[var(--h-banner)] z-20 border-b border-pietra bg-avorio/95 backdrop-blur-[2px]">
          <p className="bg-ottone/20 px-5 py-1.5 text-center text-[0.85rem] font-semibold text-notte md:px-8" role="note">
            Area clienti dimostrativa. Saldi e movimenti inventati.
          </p>
          <div className="flex items-center justify-between gap-3 px-5 py-3 md:px-8">
            <Link href={`${BASE}/home`} className="flex items-center gap-2 lg:hidden" aria-label="Home dell'area clienti">
              <Monogramma className="h-9 w-9 text-notte" />
            </Link>
            <p className="hidden text-[0.95rem] text-muto lg:block">
              {conto.profilo.nome} · <span className="text-ottone-testo">{conto.profilo.etichetta}</span>
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setNascondi(!nascondi)}
                aria-pressed={nascondi}
                className="inline-flex h-11 items-center gap-2 rounded-full border border-pietra-2 px-4 text-[0.95rem] font-semibold text-notte hover:bg-pietra"
              >
                {nascondi ? <EyeSlash size={20} weight="light" aria-hidden /> : <Eye size={20} weight="light" aria-hidden />}
                <span className="hidden sm:inline">{nascondi ? "Mostra importi" : "Nascondi importi"}</span>
                <span className="sr-only sm:hidden">Nascondi importi</span>
              </button>
              <Link href={`${BASE}/notifiche`} className="relative grid h-11 w-11 place-items-center rounded-full border border-pietra-2 text-notte hover:bg-pietra" aria-label={`Notifiche${nonLette ? `, ${nonLette} non lette` : ""}`}>
                <Bell size={20} weight="light" aria-hidden />
                {nonLette > 0 && <span aria-hidden className="absolute top-2 right-2 h-2.5 w-2.5 rounded-full bg-mattone ring-2 ring-avorio" />}
              </Link>
            </div>
          </div>
        </div>

        <main id="contenuto" tabIndex={-1} className="px-5 pt-8 pb-32 outline-none md:px-8 lg:pb-16">
          {children}
        </main>
      </div>

      {/* tab bar (telefono) */}
      <nav aria-label="Area clienti" className="fixed inset-x-0 bottom-0 z-[64] border-t border-pietra bg-carta pb-[var(--sicuro-basso)] lg:hidden">
        <ul className="grid grid-cols-5">
          {[...elenco.filter((v) => v.tab), { href: `${BASE}/altro`, nome: "Altro", I: DotsThreeOutline, tab: true }].map((v) => {
            const sel = v.nome === "Altro" ? altroAttivo : attivo(v.href);
            return (
              <li key={v.href}>
                <Link
                  href={v.href}
                  aria-current={sel ? "page" : undefined}
                  className={`flex h-[4.6rem] flex-col items-center justify-center gap-1 text-[0.78rem] ${sel ? "font-semibold text-notte" : "text-muto"}`}
                >
                  <span className={`grid h-8 w-14 place-items-center rounded-full transition-colors ${sel ? "bg-notte text-avorio" : ""}`}>
                    <v.I size={22} weight="light" aria-hidden />
                  </span>
                  {v.nome}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <Inattivita />
    </div>
  );
}
