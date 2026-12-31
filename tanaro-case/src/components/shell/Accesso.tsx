"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, type CSSProperties } from "react";
import { testoSu } from "@/components/ui/Avatar";
import { oggi } from "@/lib/date";
import { agentiDiPartenza } from "@/lib/repo";
import { useDati, useStore } from "@/lib/store";
import { useUI } from "@/lib/ui";
import { Marchio } from "./Logo";

// Ogni chiave parte un po' storta in un verso diverso, poi si ferma.
const PARTENZE = ["7deg", "-6deg", "5deg", "-8deg"];

/** Ingresso: la bacheca delle chiavi dell'agenzia. Ogni agente tocca la sua chiave ed entra. */
export function Accesso() {
  const router = useRouter();
  const d = useDati();
  const entra = useUI((s) => s.entra);
  useEffect(() => {
    useUI.getState().inizializza();
    useStore.getState().carica();
  }, []);

  // Prima che l'archivio sia caricato (o senza script) la bacheca mostra già i quattro agenti.
  const agenti = d?.agenti ?? agentiDiPartenza;
  const inVendita = d ? d.immobili.filter((i) => i.contratto === "vendita" && (i.stato === "disponibile" || i.stato === "inTrattativa")).length : null;
  const inAffitto = d ? d.immobili.filter((i) => i.contratto === "affitto" && (i.stato === "disponibile" || i.stato === "inTrattativa")).length : null;

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-[1360px] flex-col px-4 pb-6 pt-4 sm:px-8 lg:px-12 lg:pt-7">
      <header className="flex items-center justify-between gap-3">
        <Marchio compatto />
        <p className="chip chip-neutro">Demo · dati inventati</p>
      </header>

      <div className="mt-5 lg:mt-7">
        <h1 className="display text-[2.75rem] leading-[0.98] tracking-[-0.03em] sm:text-[3.5rem] lg:text-[4.75rem]" style={{ fontWeight: 800 }}>Immobiliare Bellingeri</h1>
        <p className="mt-3 text-carbone-2 lg:mt-4 lg:text-[1.125rem]">
          Il gestionale dell&apos;agenzia immobiliare, ad Alessandria. <strong className="font-semibold text-carbone">Tocca la tua chiave per entrare</strong>, senza password.
        </p>
      </div>

      <section aria-label="Scegli l'agente" className="bacheca relative mt-6 rounded-[var(--radius-l)] bg-nebbia px-2 pb-7 pt-5 sm:px-6 lg:mt-8 lg:pb-10 lg:pt-7">
        <ul className="grid grid-cols-2 gap-y-8 lg:grid-cols-4">
          {agenti.map((a, n) => {
            const visite = d ? d.visite.filter((v) => v.agenteId === a.id && v.inizio.startsWith(oggi()) && v.stato === "programmata").length : null;
            const sopra = testoSu(a.colore);
            return (
              <li key={a.id} className="binario relative flex justify-center pt-[5px]">
                <button
                  onClick={() => { entra(a.id); router.push("/oggi"); }}
                  aria-label={`Entra come ${a.nome} ${a.cognome}, ${a.ruolo}`}
                  className="chiave relative block rounded-[var(--radius-m)] text-left"
                >
                  <span className="piolo" aria-hidden />
                  <span className="gancio relative block" style={{ "--parte": PARTENZE[n % 4], "--attesa": `${120 + n * 90}ms` } as CSSProperties}>
                    <Image src="/ritagli/chiave.webp" alt="" width={360} height={1000} unoptimized priority className="ferro ombra-ritaglio" />
                    <span className="anellino" aria-hidden />
                    <span className="targhetta" style={{ background: a.colore, color: sopra }}>
                      <span className="foro" aria-hidden />
                      <span className="finestra">
                        <span className="display block text-[1.0625rem] leading-tight text-carbone lg:text-[1.25rem]">{a.nome}</span>
                        <span className="mt-0.5 block text-xs leading-snug text-carbone-2 lg:text-sm">{a.ruolo}</span>
                      </span>
                      <span className="num mt-1.5 block px-0.5 text-xs font-semibold leading-tight lg:text-sm">
                        {visite === null ? "Entra" : visite === 0 ? "Nessuna visita oggi" : visite === 1 ? "1 visita oggi" : `${visite} visite oggi`}
                      </span>
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-label="Le case dell'agenzia" className="strada relative -mt-4 lg:-mt-12">
        <div className="relative flex items-end justify-end pl-[13%] lg:pl-0 lg:pr-4">
          {/* I numeri veri dell'archivio, grandi, a sinistra della strada (solo su schermi larghi). */}
          <ul className="mr-auto hidden gap-7 self-end whitespace-nowrap pb-6 pr-4 xl:flex">
            {[[inVendita, "in vendita"], [inAffitto, "in affitto"], [8, "quartieri"]].map(([n, t]) => (
              <li key={t}>
                <span className="cifra block text-[3.25rem]" style={{ fontWeight: 800 }}>{n ?? "–"}</span>
                <span className="mt-1.5 block text-sm font-medium text-carbone-2">{t}</span>
              </li>
            ))}
          </ul>
          <div className="cartello lg:ml-[4%] lg:mr-auto xl:ml-0 xl:mr-7">
            <div className="cartello-tavola">
              <span className="display block text-[1.0625rem] leading-none tracking-[0.08em] lg:text-[1.5rem]" style={{ fontWeight: 800 }}>VENDESI</span>
              <span className="mt-1 block whitespace-nowrap text-xs font-semibold leading-tight lg:text-sm">Immobiliare <br className="lg:hidden" />Bellingeri</span>
            </div>
            <span className="cartello-palo" />
          </div>
          <Image src="/ritagli/villetta.webp" alt="Villetta rosa a due piani con portico e garage" width={1200} height={840} unoptimized className="ombra-casa relative z-[1] -mr-2 h-auto w-[36%] max-w-[280px] lg:-mr-6 lg:w-[21%]" />
          <Image src="/ritagli/palazzina.webp" alt="Palazzina color ocra con persiane verdi" width={1200} height={1185} unoptimized className="ombra-casa relative z-[2] h-auto w-[32%] max-w-[240px] lg:w-[18%]" />
          <Image src="/ritagli/condominio.webp" alt="Condominio degli anni Sessanta con balconi" width={1200} height={1150} unoptimized className="ombra-casa relative z-[1] -ml-2 h-auto w-[36%] max-w-[276px] lg:-ml-6 lg:w-[21%]" />
        </div>
        <div className="relative z-[5] h-[3px] rounded bg-carbone" aria-hidden />
      </section>

      <footer className="mt-4 flex flex-col gap-2 text-sm text-carbone-2 lg:flex-row lg:items-baseline lg:justify-between lg:gap-10">
        <p className="num text-base font-semibold text-carbone xl:hidden">
          {inVendita !== null ? `In archivio oggi: ${inVendita} immobili in vendita e ${inAffitto} in affitto, in otto quartieri.` : "Vendite e affitti ad Alessandria, in otto quartieri."}
        </p>
        <p className="hidden font-medium text-carbone xl:block">I numeri sono quelli dell&apos;archivio di oggi.</p>
        <p className="lg:text-right">Attività non reale: Immobiliare Bellingeri non esiste, i dati sono inventati. Sito dimostrativo di <a href="https://infoapex.eu" className="font-semibold text-carbone underline underline-offset-2">Apex Media</a>. Foto dimostrative.</p>
      </footer>
    </main>
  );
}
