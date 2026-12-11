"use client";

import { useEffect, useRef, useState } from "react";
import Titolo from "../Titolo";
import { BottonePrenota } from "../Prenota";
import { BottoneWhatsApp } from "../WhatsApp";
import { DOMANDE_UI, FAQ } from "@/lib/offerta";
import { traccia } from "@/lib/traccia";

const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");

export default function Domande() {
  const [testo, setTesto] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const q = norm(testo.trim());
  // "rate" trova anche "rata": confronto sulla radice della parola
  const radici = q.split(/\s+/).filter(Boolean).map((w) => (w.length > 3 ? w.slice(0, -1) : w));
  const lista = FAQ.filter((f) => radici.every((r) => norm(`${f.d} ${f.r}`).includes(r)));

  useEffect(() => {
    if (!q) return;
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => traccia("RicercaFAQ", { testo: q.slice(0, 40) }), 900);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [q]);

  return (
    <section id="domande" className="sezione pigra" aria-labelledby="domande-t">
      <div className="wrap grid gap-12 md:grid-cols-[0.8fr_1.2fr] md:gap-20">
        <div className="md:sticky md:top-[calc(var(--barra)+40px)] md:self-start">
          <p className="etichetta sinistra">Domande</p>
          <Titolo
            id="domande-t"
            righe={[{ t: "Le cose" }, { t: "che mi chiedono", larga: true }, { t: "tutti.", rosso: "tutti", corsivo: true }]}
            className="mt-5 text-[clamp(42px,10vw,92px)]"
          />
        </div>
        <div>
          <label className="relative block">
            <span className="sr-only">Cerca tra le domande</span>
            <svg viewBox="0 0 24 24" width="20" height="20" className="pointer-events-none absolute left-5 top-1/2 -translate-y-1/2 text-rosso" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14ZM21 21l-5-5" />
            </svg>
            <input type="search" value={testo} onChange={(e) => setTesto(e.target.value)} placeholder={DOMANDE_UI.cerca} className="campo !pl-14" enterKeyHint="search" />
          </label>
          <div className="mt-6 border-t border-white/10" aria-live="polite">
            {lista.map((f) => (
              <details key={f.d} className="group border-b border-white/10" open={!!q && lista.length <= 2}>
                <summary className="flex min-h-[72px] items-center justify-between gap-6 py-5 text-[19px] font-bold md:text-[21px]">
                  {f.d}
                  <span className="piu grid h-9 w-9 flex-none place-items-center rounded-full border border-rosso/70 text-rosso" aria-hidden="true">
                    <svg viewBox="0 0 20 20" width="14" height="14">
                      <path d="M10 3v14M3 10h14" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
                    </svg>
                  </span>
                </summary>
                <p className="max-w-[60ch] pb-6 text-[17px] leading-relaxed text-cenere">{f.r}</p>
              </details>
            ))}
            {lista.length === 0 && <p className="py-8 text-[17px] text-cenere">{DOMANDE_UI.nessuna}</p>}
          </div>
          <div className="riquadro mt-10 p-6 md:p-8">
            <p className="titolo text-[clamp(26px,5vw,36px)]">{DOMANDE_UI.nonTrovi}</p>
            <div className="mt-5 flex flex-col gap-3 sm:flex-row">
              <BottoneWhatsApp origine="domande" testo={DOMANDE_UI.scrivimi} className="w-full sm:w-auto" messaggio="Ciao Alex, ho una domanda su Nolo Studio: " />
              <BottonePrenota origine="domande" className="w-full sm:flex-1" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
