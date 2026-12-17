"use client";
/* Pagine 5–8: due pagine di visti (quattro timbri ciascuna) e, accanto, la scheda del viaggio scelto. */
import { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { Flip } from "gsap/Flip";
import { VIAGGI, viaggiGruppo, viaggio, type Viaggio as TViaggio } from "@data/viaggi";
import { EASE_CARTA, premi, usaLibro, vaiAPagina } from "@/lib/libro";
import { posDiPagina } from "@/lib/misure";
import { indiceDi } from "@data/pagine";
import { usaArchivio } from "@/lib/archivio";
import { PROPORZIONE, preparaTimbro } from "@/lib/timbri";
import { dataMedia, euro } from "@/lib/formati";
import { FOTO, Foto, sorgenti } from "./comuni";

gsap.registerPlugin(Flip);

const SLOT = ["paesaggio", "dettaglio", "cibo", "persone"] as const;
/* "REYKJAVIK" → "Reykjavik": i lettori di schermo leggono il nome invece di sillabarlo */
const cap = (t: string) => t.charAt(0) + t.slice(1).toLowerCase();

/* ---------- visti ---------- */
export function Visti({ gruppo }: { gruppo: "a" | "b" }) {
  const formato = usaLibro((s) => s.formato);
  const modo = usaLibro((s) => s.modo);
  const colonna = usaLibro((s) => s.colonna);
  const treD = usaLibro((s) => s.treD && !s.statico && !s.colonna);
  const scelto = usaLibro((s) => s.sel[gruppo]);
  const timbrati = usaArchivio((s) => s.timbrati);
  const lista = useMemo(() => viaggiGruppo(gruppo), [gruppo]);
  const [url, setUrl] = useState<Record<string, string>>({});
  // si disegnano solo quando il passaporto è aperto a questa pagina o a una vicina: all'avvio non costano nulla
  const vicina = usaLibro((s) => s.colonna || (s.fase === "aperto" && Math.abs(posDiPagina(s.modo, indiceDi(gruppo === "a" ? "visti-1" : "visti-2")) - s.pos) <= 1));

  /* senza scena 3D i timbri sono immagini: si disegnano una volta, con il carattere già caricato */
  useEffect(() => {
    if (treD || !vicina || Object.keys(url).length) return;
    let vivo = true;
    const fam = getComputedStyle(document.documentElement).getPropertyValue("--font-stardos").trim() || "monospace";
    void document.fonts.load(`700 30px ${fam}`).catch(() => []).then(() => {
      if (!vivo) return;
      setUrl(Object.fromEntries(lista.map((v) => [v.slug, preparaTimbro(v, fam).url])));
    });
    return () => {
      vivo = false;
    };
  }, [treD, vicina, lista, url]);

  const scegli = (v: TViaggio) => {
    premi(v.slug);
    if (modo === "singola" || colonna) window.setTimeout(() => void vaiAPagina(gruppo === "a" ? "viaggio-1" : "viaggio-2"), 420);
  };

  return (
    <>
      <div className="fila fine-riga">
        <p className="eti">Visti</p>
        <p className="eti">{gruppo === "a" ? "1 di 2" : "2 di 2"}</p>
      </div>
      <hr className="riga" style={{ marginTop: "0.8em" }} />
      <p className="txt-p tenue" style={{ marginTop: "0.9em", maxWidth: "30em" }}>
        Quattro destinazioni. Il timbro apre il programma {modo === "doppia" ? "nella pagina accanto" : "nella pagina seguente"}.
      </p>
      <div className="visti">
        {lista.map((v) => {
          const [x, y, larg, rot] = v.timbro.pos[formato];
          const impresso = colonna || timbrati.includes(v.slug);
          const rapporto = PROPORZIONE[v.timbro.forma];
          return (
            <button
              key={v.slug}
              type="button"
              className="visto"
              data-impresso={impresso ? "" : undefined}
              aria-pressed={scelto === v.slug}
              aria-label={`${cap(v.timbro.citta)}, ${v.nome}: ${v.giorni} giorni, da ${euro(v.prezzoDa)} a persona. Apri il programma`}
              style={{ left: `${x}%`, top: `${y}%`, width: `${larg}%` }}
              onClick={() => scegli(v)}
            >
              <span className="impronta" style={{ aspectRatio: `1 / ${rapporto}`, transform: `rotate(${rot}deg)` }}>
                {!treD && url[v.slug] && impresso && <img src={url[v.slug]} alt="" />}
              </span>
              <span className="nota-visto mono">
                <i aria-hidden="true" />
                {v.giorni} giorni · da {euro(v.prezzoDa)}
              </span>
            </button>
          );
        })}
      </div>
    </>
  );
}

/* ---------- scheda del viaggio ---------- */
type Scheda = "itinerario" | "compreso" | "documenti";

export function Viaggio({ gruppo }: { gruppo: "a" | "b" }) {
  const slug = usaLibro((s) => s.sel[gruppo]);
  const formato = usaLibro((s) => s.formato);
  const v = viaggio(slug);
  const [scheda, setScheda] = useState<Scheda>("itinerario");
  const [foto, setFoto] = useState(0);
  const [visore, setVisore] = useState(false);
  const dlg = useRef<HTMLDialogElement>(null);
  const galleria = useRef<HTMLDivElement>(null);
  const aggiornaBozza = usaArchivio((s) => s.aggiornaBozza);
  const nomi = useMemo(() => SLOT.map((s) => `${v.slug}-${s}`), [v.slug]);

  // cambiando viaggio si riparte dalla prima foto e dall'itinerario (stato adattato durante il render)
  const [perViaggio, setPerViaggio] = useState(slug);
  if (perViaggio !== slug) {
    setPerViaggio(slug);
    setFoto(0);
    setScheda("itinerario");
  }

  useEffect(() => {
    const d = dlg.current;
    if (!d) return;
    if (visore && !d.open) d.showModal();
    if (!visore && d.open) d.close();
  }, [visore]);

  /* cambio di fotografia: la miniatura prende il posto della grande (Flip) */
  const mostra = (i: number) => {
    if (i === foto) return;
    const el = galleria.current;
    const ridotto = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!el || ridotto) {
      setFoto(i);
      return;
    }
    const stato = Flip.getState(el.querySelectorAll("[data-flip-id]"));
    setFoto(i);
    requestAnimationFrame(() => Flip.from(stato, { duration: 0.6, ease: EASE_CARTA, absolute: true, targets: el.querySelectorAll("[data-flip-id]") }));
  };

  const chiedi = () => {
    aggiornaBozza({ destinazione: v.slug, durata: v.giorni });
    void vaiAPagina("preventivo");
  };

  const ordine = [foto, ...[0, 1, 2, 3].filter((i) => i !== foto)];
  const grande = nomi[foto];

  return (
    <>
      <div className="fila fine-riga">
        <p className="eti">
          {v.codice} · {v.formula}
        </p>
        <p className="eti solo-d">Da {v.partenza}</p>
      </div>
      <h2 className="t-dest" style={{ marginTop: "0.18em" }}>
        {v.nome}
      </h2>
      <p className="mono" style={{ marginTop: "0.5em" }}>
        {v.sottotitolo}
      </p>

      <div className="galleria" ref={galleria} key={v.slug}>
        {ordine.map((i, k) => (
          <div key={nomi[i]} data-flip-id={nomi[i]} className={k === 0 ? "g-grande" : "g-mini"}>
            <Foto
              nome={nomi[i]}
              sizes={k === 0 ? "(max-width: 699px) 86vw, 420px" : "(max-width: 699px) 28vw, 120px"}
              tendina={k === 0}
              onClick={() => (k === 0 ? setVisore(true) : mostra(i))}
              etichettaAzione={k === 0 ? `Ingrandisci: ${FOTO[nomi[i]]?.alt}` : `Mostra: ${FOTO[nomi[i]]?.alt}`}
            />
          </div>
        ))}
      </div>

      <dl className="fatti" style={{ marginTop: "1.2em" }}>
        <div>
          <dt className="eti">Prezzo da</dt>
          <dd className="grande">{euro(v.prezzoDa)}</dd>
        </div>
        <div>
          <dt className="eti">Durata</dt>
          <dd>
            {v.giorni} giorni
            <br />
            {v.notti} notti
          </dd>
        </div>
        <div>
          <dt className="eti">Periodo</dt>
          <dd>{v.periodo}</dd>
        </div>
        <div>
          <dt className="eti">Prossima</dt>
          <dd>{dataMedia(v.prossima)}</dd>
        </div>
      </dl>

      <div className="schede" role="tablist" aria-label={`Programma: ${v.nome}`} style={{ marginTop: "1.2em" }}>
        {(["itinerario", "compreso", "documenti"] as Scheda[]).map((s) => (
          <button key={s} type="button" role="tab" id={`tab-${gruppo}-${s}`} aria-selected={scheda === s} aria-controls={`pan-${gruppo}`} onClick={() => setScheda(s)}>
            {s === "itinerario" ? "Itinerario" : s === "compreso" ? "Compreso" : "Documenti"}
          </button>
        ))}
      </div>
      <div className="scorre pannello" role="tabpanel" id={`pan-${gruppo}`} aria-labelledby={`tab-${gruppo}-${scheda}`} tabIndex={0} key={`${v.slug}-${scheda}`}>
        {scheda === "itinerario" && (
          <>
            <p className="txt-p" style={{ marginBottom: "0.9em" }}>
              {v.sommario}
            </p>
            <ol className="giorni">
              {v.itinerario.map((g) => (
                <li key={g.g}>
                  <span className="mono g-n">{g.g}</span>
                  <div>
                    <h3 className="g-t">{g.titolo}</h3>
                    <p className="txt-p">{g.testo}</p>
                  </div>
                </li>
              ))}
            </ol>
          </>
        )}
        {scheda === "compreso" && (
          <>
            <h3 className="eti">Compreso nel prezzo</h3>
            <ul className="elenco piu">
              {v.incluso.map((x) => (
                <li key={x} className="txt-p">
                  {x}
                </li>
              ))}
            </ul>
            <h3 className="eti" style={{ marginTop: "1.2em" }}>
              Non compreso
            </h3>
            <ul className="elenco meno">
              {v.escluso.map((x) => (
                <li key={x} className="txt-p">
                  {x}
                </li>
              ))}
            </ul>
          </>
        )}
        {scheda === "documenti" && (
          <>
            <h3 className="eti">Documenti per cittadini italiani</h3>
            <ul className="elenco">
              {v.documenti.map((x) => (
                <li key={x} className="txt-p">
                  {x}
                </li>
              ))}
            </ul>
            <p className="demo-nota" style={{ marginTop: "1em" }}>
              L&apos;agenzia controlla scadenze e visti alla conferma e di nuovo 30 giorni prima della partenza.
            </p>
          </>
        )}
      </div>

      <div className="fila azione" style={{ marginTop: "1em" }}>
        <button type="button" className="casella piena" style={{ flex: "1 1 auto" }} onClick={chiedi}>
          Richiedi un preventivo{formato === "d" ? `: ${v.nome}` : ""}
        </button>
      </div>

      <dialog ref={dlg} className="visore" onClose={() => setVisore(false)} onClick={(e) => e.target === dlg.current && setVisore(false)} aria-label={`Fotografia: ${v.nome}`}>
        {visore && (
          <>
            <button type="button" className="tasto" onClick={() => setVisore(false)} autoFocus>
              Chiudi
            </button>
            <figure>
              <picture>
                <source type="image/avif" srcSet={sorgenti(grande, "avif")} sizes="100vw" />
                <source type="image/webp" srcSet={sorgenti(grande, "webp")} sizes="100vw" />
                <img src={`/foto/${grande}-1280.webp`} alt={FOTO[grande]?.alt ?? ""} />
              </picture>
            </figure>
            <figcaption>
              {FOTO[grande]?.luogo ? `${FOTO[grande].luogo} · ` : ""}Fotografia di {FOTO[grande]?.autore}, Pexels
            </figcaption>
          </>
        )}
      </dialog>
    </>
  );
}

export const TUTTI_I_VIAGGI = VIAGGI;
