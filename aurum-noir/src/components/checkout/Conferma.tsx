"use client";
import { useEffect, useState } from "react";
import { dataLunga, euro } from "@/lib/format";
import { ETICHETTA_CONSERVAZIONE } from "@/lib/spedizione";
import type { Conservazione } from "@/lib/catalog/types";
import { articoloDa, traccia } from "@/lib/track";
import { Link } from "../motion/TransitionLink";

interface Ordine {
  ordine: string;
  totale: number;
  spedizione: number;
  email: string;
  righe: { slug: string; nome: string; variante: string; prezzo: number; qta: number; categoria: string }[];
  date: { conservazione: Conservazione; data: string }[];
  regalo: boolean;
}

export function Conferma() {
  const [o, setO] = useState<Ordine | null | undefined>(undefined);
  useEffect(() => {
    let x: Ordine | null = null;
    try {
      x = JSON.parse(sessionStorage.getItem("an-ordine") || "null");
    } catch {}
    // eslint-disable-next-line react-hooks/set-state-in-effect -- riepilogo salvato dal checkout in sessionStorage
    setO(x);
    if (x && !sessionStorage.getItem(`an-tracciato-${x.ordine}`)) {
      sessionStorage.setItem(`an-tracciato-${x.ordine}`, "1");
      traccia("purchase", { transazione: x.ordine, valore: x.totale / 100, email: x.email, articoli: x.righe.map((r) => articoloDa(r)) });
    }
  }, []);

  if (o === undefined) return <div className="min-h-[50vh]" />;
  if (!o) {
    return (
      <div className="py-16 text-center">
        <h1 className="titolo text-5xl">Grazie.</h1>
        <Link href="/boutique" className="cta cta-oro mt-8">
          Torna alla boutique
        </Link>
      </div>
    );
  }
  return (
    <div className="py-6">
      <p className="etichetta text-aurum">Ordine {o.ordine}</p>
      <h1 className="titolo mt-4 text-[clamp(3rem,7vw,6rem)]">
        Il rito <em>è iniziato</em>.
      </h1>
      <p className="mt-6 text-[17px] text-avorio/85">
        Ti abbiamo scritto a <span className="text-perla">{o.email}</span>. Il giorno della partenza ricevi il tracciamento del corriere{o.regalo ? "; il destinatario riceve solo il pacco e il tuo biglietto, mai il prezzo" : ""}.
      </p>
      <ul className="mt-10 divide-y divide-filetto rounded-2xl border border-filetto">
        {o.date.map((d) => (
          <li key={d.conservazione} className="flex flex-wrap items-center justify-between gap-2 p-5">
            <span>Spedizione {ETICHETTA_CONSERVAZIONE[d.conservazione].nome.toLowerCase()}</span>
            <span className="text-perla first-letter:uppercase">{dataLunga(d.data)}</span>
          </li>
        ))}
        <li className="flex justify-between p-5 text-lg">
          <span>Totale</span>
          <span className="font-semibold tabular-nums">{euro(o.totale)}</span>
        </li>
      </ul>
      <div className="mt-10 flex flex-wrap gap-4">
        <Link href="/guide/come-servire-il-caviale" className="cta cta-linea">
          Come servirlo al meglio
        </Link>
      </div>
    </div>
  );
}
