"use client";

import { useEffect, useState } from "react";
import { PREZZI, STUDIO, TRAINER } from "@/data/catalogo";
import { euro } from "@/lib/date";
import { resetDemo, setSignature } from "@/lib/repo";
import { useDati } from "@/components/ui/Avvio";
import { Conferma } from "@/components/ui/Finestra";
import { Icona } from "@/components/ui/Icona";
import { toast } from "@/components/ui/Toast";
import { Testata } from "./Shell";

export function Impostazioni() {
  const dati = useDati();
  const [firma, setFirma] = useState("");
  const [reset, setReset] = useState(false);
  useEffect(() => {
    if (dati) setFirma(dati.firma);
  }, [dati]);
  if (!dati) return null;

  return (
    <>
      <Testata titolo="Impostazioni" sotto="Dati dello studio, regole delle prenotazioni e demo." />
      <div className="grid max-w-[900px] gap-4">
        <section className="carta p-5" aria-labelledby="imp-firma">
          <h2 id="imp-firma" className="font-semibold">
            Firma dei messaggi WhatsApp
          </h2>
          <p className="mt-1 text-[0.9rem] text-grafite-2">Il nome con cui ti presenti nei messaggi già scritti a lead e iscritti.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <label htmlFor="firma" className="sr-only">
              Nome
            </label>
            <input id="firma" className="campo max-w-[280px]" value={firma} onChange={(e) => setFirma(e.target.value)} />
            <button
              className="btn btn-scuro"
              disabled={firma.trim() === dati.firma}
              onClick={() => {
                setSignature(firma);
                toast("Firma salvata: i prossimi messaggi useranno questo nome.");
              }}
            >
              Salva firma
            </button>
          </div>
        </section>

        <section className="carta p-5" aria-labelledby="imp-regole">
          <h2 id="imp-regole" className="font-semibold">
            Regole delle prenotazioni
          </h2>
          <dl className="mt-3 grid gap-2 text-[0.92rem] sm:grid-cols-[14rem_1fr]">
            <dt className="text-grafite-2">Posti per corso</dt>
            <dd className="num">12 (personal: 1)</dd>
            <dt className="text-grafite-2">Disdetta</dt>
            <dd>Fino a 2 ore prima dell&apos;inizio</dd>
            <dt className="text-grafite-2">Lista d&apos;attesa</dt>
            <dd>Chi è primo entra da solo quando si libera un posto</dd>
            <dt className="text-grafite-2">Prenotazioni aperte</dt>
            <dd>7 giorni prima</dd>
          </dl>
        </section>

        <section className="carta p-5" aria-labelledby="imp-studio">
          <h2 id="imp-studio" className="font-semibold">
            Studio
          </h2>
          <dl className="mt-3 grid gap-2 text-[0.92rem] sm:grid-cols-[14rem_1fr]">
            <dt className="text-grafite-2">Indirizzo</dt>
            <dd>
              {STUDIO.via}, {STUDIO.cap} {STUDIO.citta}
            </dd>
            <dt className="text-grafite-2">Orari</dt>
            <dd>{STUDIO.orari.map((o) => `${o.giorni} ${o.ore}`).join(" · ")}</dd>
            <dt className="text-grafite-2">Trainer</dt>
            <dd>{TRAINER.map((t) => t.nome).join(", ")}</dd>
            <dt className="text-grafite-2">Listino</dt>
            <dd className="num">{PREZZI.map((p) => `${p.nome} ${euro(p.prezzo)}`).join(" · ")}</dd>
          </dl>
        </section>

        <section className="carta border-arancio/40 p-5" aria-labelledby="imp-demo">
          <h2 id="imp-demo" className="font-semibold">
            Demo
          </h2>
          <p className="mt-1 text-[0.9rem] text-grafite-2">I dati vivono solo in questo browser. Il ripristino riporta lead, iscritti, prenotazioni e incassi a com&apos;erano all&apos;inizio.</p>
          <button className="btn btn-bordo mt-3 text-grafite" onClick={() => setReset(true)}>
            <Icona nome="ricomincia" size={18} /> Reset demo
          </button>
        </section>
      </div>
      <Conferma
        aperta={reset}
        titolo="Ripristinare la demo?"
        testo="Tornano i dati iniziali. Le modifiche fatte finora (anche dall'area clienti e dal sito) si perdono."
        conferma="Ripristina i dati"
        onAnnulla={() => setReset(false)}
        onConferma={() => {
          resetDemo();
          setReset(false);
          toast("Demo ripristinata: dati iniziali di nuovo al loro posto.");
        }}
      />
    </>
  );
}
