"use client";

/* La parte della scheda prodotto che reagisce: scelta della taglia, prezzo, pulsante d'acquisto,
   pezzi rimasti (solo dalle scorte vere, solo quando sono 3 o meno) e barra fissa sul telefono. */
import { useEffect, useRef, useState } from "react";
import type { Prodotto } from "@/lib/catalogo";
import type { Misura } from "@/lib/misure";
import { euro } from "@/lib/testo";
import { evento } from "@/lib/traccia";
import { useNegozio } from "./Negozio";

let scorteInCorso: Promise<Record<string, number>> | null = null;
function leggiScorte(): Promise<Record<string, number>> {
  scorteInCorso ??= fetch("/api/stock").then((r) => (r.ok ? r.json() : { scorte: {} })).then((d) => d.scorte || {}).catch(() => ({}));
  return scorteInCorso;
}

/* bozza: in anteprima i dati che mancano si vedono come [DA CONFERMARE]; sul dominio vero la riga non compare. */
export function Acquisto({ p, misure, soglia, arrivo, bozza }: { p: Prodotto; misure: Record<string, Misura>; soglia: number; arrivo: string; bozza: boolean }) {
  const { aggiungi } = useNegozio();
  const [taglia, setTaglia] = useState(p.tagliaIniziale);
  const [rimasti, setRimasti] = useState<number | null>(null);
  const [barra, setBarra] = useState(false);
  const pulsante = useRef<HTMLButtonElement>(null);
  const scelta = p.taglie.find((t) => t.id === taglia) ?? p.taglie[0];
  const piuFormati = !p.tagliaUnica && p.taglie.length > 1;
  const inFoto = piuFormati && p.tagliaFoto
    ? (p.taglieClassiche ? `Taglia ${p.tagliaFoto}` : p.taglie.find((t) => t.id === p.tagliaFoto)?.nome ?? null)
    : null;

  // ?taglia=S negli indirizzi delle campagne e di Google Merchant Center
  useEffect(() => {
    const t = new URLSearchParams(location.search).get("taglia")?.toLowerCase();
    const trovata = t && p.taglie.find((x) => x.id.toLowerCase() === t);
    if (trovata) setTaglia(trovata.id);
  }, [p.taglie]);

  useEffect(() => {
    let vivo = true;
    leggiScorte().then((s) => { if (vivo && typeof s[p.id] === "number") setRimasti(s[p.id]); });
    return () => { vivo = false; };
  }, [p.id]);

  useEffect(() => {
    evento("view_item", { value: scelta.prezzo, items: [{ item_id: p.id, item_name: p.nome, item_variant: p.tagliaUnica ? undefined : scelta.id, price: scelta.prezzo, quantity: 1 }] });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p.id]);

  // la barra fissa compare solo quando il pulsante principale esce dallo schermo
  useEffect(() => {
    const el = pulsante.current;
    if (!el || !("IntersectionObserver" in window)) return;
    const oss = new IntersectionObserver(([v]) => setBarra(!v.isIntersecting && v.boundingClientRect.top < 0), { threshold: 0 });
    oss.observe(el);
    return () => oss.disconnect();
  }, []);

  const esaurito = rimasti === 0;
  const m = misure[scelta.id];
  const compra = () => aggiungi({ id: p.id, taglia: scelta.id });

  return (
    <>
      {p.taglie.length > 1 ? (
        <fieldset className="taglie">
          <legend className="dato">{p.taglieClassiche ? "Taglia" : "Formato"}</legend>
          {p.taglie.map((t) => (
            <label className="taglia" key={t.id}>
              <input type="radio" name="taglia" value={t.id} checked={t.id === scelta.id} onChange={() => setTaglia(t.id)} />
              <span className={"taglia__corpo" + (p.taglieClassiche ? "" : " taglia__corpo--nome")}>
                {p.taglieClassiche && <span className="taglia__sigla">{t.nome}</span>}
                <span className="taglia__testi">
                  {!p.taglieClassiche && <strong>{t.nome}</strong>}
                  {t.nota && <span className="taglia__nota">{t.nota}</span>}
                  {p.tagliaFoto === t.id && <span className="dato">È {p.taglieClassiche ? "la taglia" : "il formato"} in foto</span>}
                </span>
                <span className="prezzo taglia__prezzo">{euro(t.prezzo)}</span>
              </span>
            </label>
          ))}
        </fieldset>
      ) : (
        <p className="dato">{p.tagliaUnica ? "Taglia unica" : `Disponibile nella taglia ${scelta.nome}`}</p>
      )}

      {(m || inFoto || bozza) && (
        <dl className="fatti misure">
          {(m || bozza) && <div><dt className="dato">Altezza</dt><dd>{m ? `${m.a} cm` : "[DA CONFERMARE]"}</dd></div>}
          {(m || bozza) && <div><dt className="dato">Larghezza</dt><dd>{m ? `${m.l} cm` : "[DA CONFERMARE]"}</dd></div>}
          {piuFormati && (inFoto || bozza) && <div><dt className="dato">In foto</dt><dd>{inFoto ?? "[DA CONFERMARE]"}</dd></div>}
        </dl>
      )}

      <div className="acquisto">
        <p className="prezzo acquisto__prezzo" aria-live="polite">{euro(scelta.prezzo)}</p>
        <button ref={pulsante} type="button" className="pulsante pulsante--acquisto pulsante--pieno" onClick={compra} disabled={esaurito}>
          {esaurito ? "Non disponibile adesso" : "Aggiungi al carrello"}
        </button>
        {rimasti !== null && rimasti > 0 && rimasti <= 3 && (
          <p className="acquisto__rimasti" role="status">{rimasti === 1 ? "Ne resta 1" : `Ne restano ${rimasti}`}</p>
        )}
        <ul className="acquisto__note">
          <li>{arrivo}</li>
          <li>
            Spedizione assicurata {euro(scelta.spedizione)}
            {scelta.spedizione <= 15 && (scelta.prezzo >= soglia ? ": con questa composizione è gratuita." : `, gratuita sopra ${euro(soglia).replace(",00", "")}.`)}
            {scelta.spedizione > 15 && "."}
          </li>
          <li>Ritiro gratuito in bottega ad Alessandria.</li>
          <li>Reso gratuito entro 14 giorni.</li>
          <li>Confezione regalo e biglietto scritto a mano in omaggio.</li>
        </ul>
      </div>

      <div className="barra-acquisto" data-visibile={barra && !esaurito ? "si" : "no"} aria-hidden={!barra}>
        <div>
          <p className="barra-acquisto__nome">{p.nome}{p.tagliaUnica ? "" : ` · ${scelta.nome}`}</p>
          <p className="prezzo">{euro(scelta.prezzo)}</p>
        </div>
        <button type="button" className="pulsante pulsante--acquisto" onClick={compra} tabIndex={barra ? 0 : -1}>Aggiungi al carrello</button>
      </div>
    </>
  );
}
