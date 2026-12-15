"use client";

import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Planimetria } from "@/components/ui/Planimetria";
import { oggi } from "@/lib/date";
import { useDati, useStore } from "@/lib/store";
import { useUI } from "@/lib/ui";
import { Marchio } from "./Logo";

export function Accesso() {
  const router = useRouter();
  const d = useDati();
  const entra = useUI((s) => s.entra);
  useEffect(() => {
    useUI.getState().inizializza();
    useStore.getState().carica();
  }, []);

  return (
    <main className="grid min-h-dvh lg:grid-cols-[1.1fr_1fr]">
      <section className="relative hidden overflow-hidden border-r border-linea bg-carta lg:flex lg:flex-col lg:justify-between lg:p-12">
        <span className="text-petrolio"><Marchio /></span>
        <div className="mx-auto w-full max-w-[560px]">
          <Planimetria seme="accesso-tanaro" locali={5} mq={142} bagni={2} animata className="w-full" />
          <p className="mt-6 flex items-baseline justify-between border-t border-linea pt-3 text-sm text-carbone-3">
            <span className="indirizzo text-carbone-2">Via Trotti 31, <span className="quartiere">Centro</span></span>
            <span className="num">5 locali · 142 m² · TC-0615</span>
          </p>
        </div>
        <p className="max-w-sm text-sm text-carbone-3">Agenzia immobiliare dal 1998. Quattro agenti, otto quartieri, un archivio solo.</p>
      </section>

      <section className="flex flex-col justify-center px-5 py-10 sm:px-10 lg:px-16">
        <span className="mb-10 text-petrolio lg:hidden"><Marchio /></span>
        <h1 className="titolo-pagina">Chi sei oggi?</h1>
        <p className="mt-2 max-w-md text-carbone-2">Entra come agente (demo): ognuno vede la sua giornata, le sue visite e le sue trattative. Nessuna password.</p>
        <ul className="mt-8 grid gap-2.5">
          {(d?.agenti ?? []).map((a) => {
            const visite = d!.visite.filter((v) => v.agenteId === a.id && v.inizio.startsWith(oggi()) && v.stato === "programmata").length;
            return (
              <li key={a.id}>
                <button
                  onClick={() => { entra(a.id); router.push("/oggi"); }}
                  className="group flex w-full items-center gap-4 rounded-[var(--radius-m)] border border-linea bg-carta p-3 pr-4 text-left transition-[border-color,box-shadow] hover:border-linea-forte hover:shadow-[var(--ombra-m)]"
                >
                  <span className="relative h-16 w-16 shrink-0 overflow-hidden rounded-[var(--radius-s)] bg-pietra-scura">
                    <Image src={a.foto} alt="" fill sizes="64px" className="object-cover" priority />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[1.05rem] font-semibold">{a.nome} {a.cognome}</span>
                    <span className="block text-sm text-carbone-2">{a.ruolo}</span>
                    <span className="mt-1 flex items-center gap-1.5 text-xs text-carbone-3">
                      <span className="h-2 w-2 rounded-full" style={{ background: a.colore }} aria-hidden />
                      <span className="num">{visite === 0 ? "Nessuna visita oggi" : visite === 1 ? "1 visita oggi" : `${visite} visite oggi`}</span>
                    </span>
                  </span>
                  <ArrowRight size={18} className="text-carbone-3 transition-transform group-hover:translate-x-0.5 group-hover:text-petrolio" aria-hidden />
                </button>
              </li>
            );
          })}
        </ul>
        <p className="mt-8 text-xs text-carbone-3">Demo con dati inventati · Tanaro Case non esiste · progetto di <a href="https://infoapex.eu" className="underline underline-offset-2 hover:text-carbone">Apex Media</a></p>
      </section>
    </main>
  );
}
