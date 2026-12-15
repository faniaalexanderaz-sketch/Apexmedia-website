"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { contaPezzi, nomeRiga } from "@/lib/carrello";
import { faseAttuale, fasi } from "@/lib/ordini";
import { euro } from "@/lib/soldi";
import { useIdratato, useTondo } from "@/lib/store";
import { IcoRipeti } from "../Icone";

const DATA = new Intl.DateTimeFormat("it-IT", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Rome" });

export function Ordini() {
  const pronto = useIdratato((s) => s.pronto);
  const ordini = useTondo((s) => s.ordini);
  const riordina = useTondo((s) => s.riordina);
  const [adesso, setAdesso] = useState(0);
  useEffect(() => setAdesso(Date.now()), []);

  return (
    <div className="contenitore py-10 md:py-16">
      <h1 className="titolo titolo-l">I miei ordini</h1>
      <p className="mt-3 max-w-[50ch] text-[var(--color-nero-2)]">Restano salvati in questo browser. Riordina in un tocco: il carrello si riempie uguale, poi controlli e paghi.</p>
      {!pronto ? null : ordini.length === 0 ? (
        <div className="mt-10 rounded-[26px] border-2 border-dashed border-black/25 p-8">
          <p className="titolo titolo-s">Ancora nessun ordine.</p>
          <p className="mt-2 text-[var(--color-nero-2)]">Quando ordini, li trovi qui con il tracking e il tasto per rifarli uguali.</p>
          <Link href="/componi" className="btn btn-blu mt-5">
            Componi la prima pizza
          </Link>
        </div>
      ) : (
        <ul className="mt-8 grid gap-4 md:grid-cols-2">
          {ordini.map((o) => {
            const fase = adesso ? faseAttuale(o, adesso) : 0;
            const inCorso = fase < 4;
            return (
              <li key={o.id} className="flex flex-col rounded-[26px] bg-white p-5 ring-2 ring-[var(--color-nero)]">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="titolo text-[1.2rem]">{o.id}</p>
                    <p className="text-[0.9rem] text-[var(--color-nero-2)]">
                      {DATA.format(o.creato)} · {o.modalita === "consegna" ? "Consegna" : "Asporto"}
                    </p>
                  </div>
                  <span className={`chip-tag ${inCorso ? "bg-[var(--color-pesca)]" : "bg-[var(--color-pistacchio)]/60"}`}>{fasi(o.modalita)[fase]}</span>
                </div>
                <p className="mt-3 flex-1 text-[0.95rem]">
                  {o.righe.map((r) => `${r.qta}× ${nomeRiga(r)}`).join(", ")}
                </p>
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <p className="titolo mr-auto text-[1.25rem]">{euro(o.totali.totale)}</p>
                  <Link href={`/ordine/${o.id}`} className="btn btn-chiaro btn-piccolo">
                    {inCorso ? "Segui l'ordine" : "Dettagli"}
                  </Link>
                  <button type="button" className="btn btn-blu btn-piccolo" onClick={() => riordina(o.id)} aria-label={`Riordina ${o.id}: ${contaPezzi(o.righe)} prodotti`}>
                    <IcoRipeti size={18} /> Riordina
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
