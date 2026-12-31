"use client";
import Link from "next/link";
import { useState } from "react";
import { ArrowsClockwise, Copy, FilePdf } from "@phosphor-icons/react";
import { chiedi, type ErroreApi } from "@/lib/client";
import { useDati, useDemo } from "./Contesto";
import { Testata } from "./Guscio";

import { Margherita } from "./Margherita";
import { Attesa } from "./Pezzi";

type Dati = { locale: string; nome: string; attesa: boolean; punti: { punto: string; codice: string; link: string; qr: string }[] };
const PUNTI: Record<string, { nome: string; spiega: string }> = {
  tavolo: { nome: "Segnaposto sul tavolo", spiega: "I vostri clienti lo guardano già per girarlo. Stampato su un foglio, piegato in tre, sta in piedi accanto al cubotto." },
  cassa: { nome: "Cassa", spiega: "Un cartello A4 per chi sta pagando. È il momento in cui la visita si può segnare subito." },
  asporto: { nome: "Cartone d'asporto", spiega: "Otto adesivi per foglio, da mettere sul cartone. Così entra in archivio anche chi non si siede." },
  lista: { nome: "Lista d'attesa", spiega: "Una locandina per la vetrina del locale che sta per aprire." },
};

export function Raccogli() {
  const { locale, avvisa, tocca } = useDemo();
  const { dati: d, errore } = useDati<Dati>(`/api/raccogli?locale=${locale}`);
  const [scelto, setScelto] = useState("tavolo");
  const [cambia, setCambia] = useState(false);
  const p = d?.punti.find((x) => x.punto === scelto) ?? d?.punti[0];
  const prova = async () => {
    try {
      const r = await chiedi<{ nome: string; locale: string }>("/api/raccogli", { metodo: "POST", corpo: { azione: "instagram", locale: locale === "rete" ? null : locale }, tentativi: 1 });
      avvisa(`Simulazione: ${r.nome} assegnato a ${r.locale}`);
      tocca();
    } catch (e) { avvisa((e as ErroreApi).message, "errore"); }
  };
  const revoca = async () => {
    try {
      await chiedi("/api/raccogli", { metodo: "POST", corpo: { azione: "revoca", codice: p!.codice }, tentativi: 1 });
      avvisa("Il vecchio QR è spento. Questo è quello nuovo.");
      tocca();
    } catch (e) { avvisa((e as ErroreApi).message, "errore"); }
    setCambia(false);
  };
  return (
    <>
      <Testata bassa titolo="Raccogli clienti" sotto={d ? `QR di ${d.nome}${locale === "rete" ? ", come esempio. Per gli altri scegli il locale in alto" : ""}` : " "} />
      <div className="fascia raccogli">
        {!d || !p ? <Attesa errore={errore} /> : <>
          <section aria-label="Punti in cui raccogliere clienti">
            <div className="gruppi" role="group" aria-label="Dove si mette il QR">
              {d.punti.map((x) => <button key={x.punto} aria-pressed={x.punto === p.punto} onClick={() => { setScelto(x.punto); setCambia(false); }}>{PUNTI[x.punto].nome}</button>)}
            </div>
            <div className={`anteprima a-${p.punto}`} role="img" aria-label={`Anteprima: ${PUNTI[p.punto].nome}`}>
              <div>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/materiali/logo-bianco.webp" alt="" />
                <strong>{d.attesa ? "Stiamo per aprire" : p.punto === "asporto" ? "Il primo petalo è già tuo" : "Segui la margherita"}</strong>
                <p>{d.attesa ? "Lascia nome e telefono: ti scriviamo appena si può prenotare." : "Il primo petalo è già tuo. A ogni visita ne colori uno. All'ottavo ti aspetta un premio."}</p>
                <Margherita petali={1} tono="bianco" />
              </div>
              <div className="qr" dangerouslySetInnerHTML={{ __html: p.qr }} />
            </div>
          </section>
          <div className="colonna">
            <section>
              <h2>{PUNTI[p.punto].nome}</h2>
              <p>{PUNTI[p.punto].spiega}</p>
              <p className="link-breve">{p.link.replace(/^https?:\/\//, "")}</p>
              <div className="tasti in-colonna">
                <a className="tasto" href={`/api/segnaposto?codice=${p.codice}`} target="_blank" rel="noreferrer"><FilePdf aria-hidden weight="bold" />Apri il PDF da stampare</a>
                <button className="tasto linea" onClick={() => navigator.clipboard.writeText(p.link).then(() => avvisa("Link copiato"), () => avvisa("Copia il link a mano: il browser non lo permette.", "errore"))}><Copy aria-hidden weight="bold" />Copia il link</button>
                {cambia ? <div className="conferma"><p>Il QR attuale smette di funzionare, anche se è già stampato.</p><div className="tasti"><button className="tasto piccolo" onClick={revoca}>Sì, cambialo</button><button className="tasto linea piccolo" onClick={() => setCambia(false)}>No</button></div></div>
                  : <button className="collega" onClick={() => setCambia(true)}><ArrowsClockwise aria-hidden weight="bold" />Spegni questo QR e fanne uno nuovo</button>}
              </div>
            </section>
            {!d.attesa && <section className="meta">
              <h2>Dalla pubblicità</h2>
              <p>Chi compila il modulo della pubblicità entra da solo in questo elenco, già assegnato al locale più vicino.</p>
              <button className="tasto nero" onClick={prova}>Simula un contatto da Instagram</button>
              <p className="nota">È una simulazione: la persona è inventata e Meta non è collegata.</p>
              <Link className="collega" href="/clienti">Vai all&apos;elenco</Link>
            </section>}
          </div>
        </>}
      </div>
    </>
  );
}
