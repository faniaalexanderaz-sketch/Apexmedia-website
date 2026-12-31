"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowsOut, Copy, X } from "@phosphor-icons/react";
import { appenaEntrato } from "@/lib/client";
import { adesso, quantoFa } from "@/lib/tempo";
import { useDati, useDemo } from "./Contesto";
import { Margherita } from "./Margherita";

/* Pensata per lo schermo condiviso: QR enorme a tinte piene, scritte grandi, niente dettagli sottili che la
   compressione della videochiamata cancella. */
export function Presenta() {
  const { arrivi, avvisa } = useDemo();
  const { dati: d, errore } = useDati<{ codice: string; link: string; qr: string; locale: string }>("/api/raccogli?presenta=1");
  const primi = useRef<Set<string> | null>(null);
  const [giro, setGiro] = useState(0);
  const ultimo = arrivi[0];
  useEffect(() => {
    if (primi.current === null) { primi.current = new Set(arrivi.map((a) => a.id)); return; }
    if (arrivi.some((a) => !primi.current!.has(a.id))) { arrivi.forEach((a) => primi.current!.add(a.id)); setGiro((n) => n + 1); }
  }, [arrivi]);
  const intero = () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.())?.catch(() => {});
  return (
    <main className="presenta-pagina">
      <section className="presenta-qr" aria-label="QR per iscriversi">
        {d ? <div className="qr" dangerouslySetInnerHTML={{ __html: d.qr }} /> : <p className="vuoto">{errore ?? "Preparo il QR"}</p>}
        {d && <button className="link-grande" onClick={() => navigator.clipboard.writeText(d.link).then(() => avvisa("Link copiato"), () => {})}>{d.link.replace(/^https?:\/\//, "")}<Copy aria-label="Copia il link" weight="bold" /></button>}
      </section>
      <section className="presenta-lato">
        <div className="presenta-alto">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/materiali/logo-bianco.webp" alt="PizzaClub No Limits" />
          <div><button aria-label="Tutto schermo" onClick={intero}><ArrowsOut aria-hidden weight="bold" /></button><Link href="/oggi" aria-label="Torna al gestionale"><X aria-hidden weight="bold" /></Link></div>
        </div>
        <div className="presenta-centro">
          {ultimo ? (
            <div key={ultimo.id} className="entrato" role="status"><Margherita key={giro} petali={ultimo.provenienza.startsWith("QR") ? 1 : 0} da={giro ? 0 : undefined} tono="bianco" ritardo={350} /><p>{appenaEntrato(ultimo.nome)} da {ultimo.locale}</p></div>
          ) : (
            <div className="invito"><Margherita petali={0} tono="bianco" disegna /><h1>Inquadra e colora il primo petalo</h1><p>Si apre l&apos;iscrizione di {d?.locale ?? "Somma Lombardo"}, come dal segnaposto sul tavolo.</p></div>
          )}
        </div>
        {arrivi.length > 1 && <ul className="presenta-lista">{arrivi.slice(1, 6).map((a) => <li key={a.id}><b>{a.nome}</b><span>{a.locale}, {quantoFa(a.quando, adesso())}</span></li>)}</ul>}
        <p className="presenta-nota">Dimostrazione preparata da Apex Media. I dati inseriti vengono cancellati entro 24 ore.</p>
      </section>
    </main>
  );
}
