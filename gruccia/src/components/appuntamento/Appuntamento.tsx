"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { SERVIZI, FASCE_SERA, fasceDelGiorno, occupata, type Servizio } from "@data/servizi";
import { MAISON } from "@data/maison";
import { trovaCapo } from "@data/collezione";
import { foto, fotoCapo } from "@/lib/foto";
import { negozio, useNegozio, MAX_PROVA } from "@/lib/borsa";
import { prossimiGiorni, giornoBreve, giornoLungo, isoGiorno, daIso, conOra } from "@/lib/giorni";
import { scaricaIcs, codice } from "@/lib/ics";
import { registra, gsap, ridotto } from "@/lib/moto";
import { useLenis } from "@/lib/lenis";
import { Freccia } from "@/components/Freccia";
import { Badge } from "@/components/guscio/Badge";
import "./appuntamento.css";

const FOTO_SERVIZIO: Record<Servizio["id"], string> = {
  privato: "foto/boutique-sera",
  prova: "foto/boutique-specchio",
  modifiche: "foto/atelier-cucitura",
  misura: "foto/boutique-campioni",
};
type Fatto = { codice: string; servizio: Servizio; giorno: Date; ora: string; nome: string; capi: string[] };

export function Appuntamento() {
  const { prova } = useNegozio();
  const [servizio, setServizio] = useState<Servizio["id"]>("privato");
  const [giorni, setGiorni] = useState<Date[]>([]);
  const [giorno, setGiorno] = useState<string | null>(null);
  const [ora, setOra] = useState<string | null>(null);
  const [nome, setNome] = useState("");
  const [recapito, setRecapito] = useState("");
  const [note, setNote] = useState("");
  const [errore, setErrore] = useState("");
  const [fatto, setFatto] = useState<Fatto | null>(null);
  const radice = useRef<HTMLElement>(null);
  const s = SERVIZI.find((x) => x.id === servizio)!;
  const g = giorno ? daIso(giorno) : null;
  useLenis();

  // giorni calcolati nel browser (la data di oggi), e la scelta arrivata dallo specchio
  useEffect(() => {
    const t = setTimeout(() => {
      const gg = prossimiGiorni(14);
      setGiorni(gg);
      const q = new URLSearchParams(location.search);
      const sv = q.get("servizio");
      if (sv && SERVIZI.some((x) => x.id === sv)) setServizio(sv as Servizio["id"]);
      const gi = q.get("giorno");
      if (gi && gg.some((d) => isoGiorno(d) === gi)) {
        setGiorno(gi);
        const o = q.get("ora");
        const d = daIso(gi)!;
        if (o && fasceDelGiorno(d).includes(o) && !occupata(d, o)) setOra(o);
      } else setGiorno(isoGiorno(gg[0]));
    }, 0);
    return () => clearTimeout(t);
  }, []);

  // la foto cambia con il servizio: tendina dal basso
  useEffect(() => {
    registra();
    const el = radice.current?.querySelector<HTMLElement>(`.app-foto img[data-s="${servizio}"]`);
    if (!el || ridotto()) return;
    gsap.fromTo(el, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.2, ease: "sipario" });
    gsap.fromTo(el, { scale: 1.08 }, { scale: 1, duration: 1.6, ease: "sipario" });
  }, [servizio]);

  useEffect(() => {
    if (!fatto || ridotto()) return;
    const el = radice.current?.querySelector(".invito");
    if (el) gsap.fromTo(el, { clipPath: "inset(0% 50% 0% 50%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.3, ease: "expo.inOut" });
  }, [fatto]);

  const conferma = () => {
    if (!g || !ora) return setErrore("Scegliete il giorno e l'ora.");
    if (nome.trim().length < 3) return setErrore("Scrivete nome e cognome: li mettiamo sull'invito.");
    if (recapito.trim().length < 6) return setErrore("Lasciate un telefono o un'email, anche inventati: non li usiamo.");
    setErrore("");
    setFatto({ codice: codice("AP"), servizio: s, giorno: g, ora, nome: nome.trim(), capi: servizio === "prova" ? prova.map((r) => `${trovaCapo(r.slug)?.nome} (${r.taglia})`) : [] });
    window.scrollTo({ top: 0 });
  };

  return (
    <main className="app" ref={radice}>
      <div className="app-foto" aria-hidden="true">
        <div className="app-cornice">
          {SERVIZI.map((x) => {
            const f = foto(FOTO_SERVIZIO[x.id]);
            return (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={x.id}
                data-s={x.id}
                className={x.id === servizio ? "su" : undefined}
                src={`/_next/image?url=${encodeURIComponent(f.src)}&w=1280&q=70`}
                alt=""
                width={f.width}
                height={f.height}
                loading={x.id === "privato" ? "eager" : "lazy"}
                style={{ backgroundImage: `url(${f.blurDataURL})` }}
              />
            );
          })}
        </div>
        <p className="etichetta app-didascalia">{s.nome}</p>
      </div>

      <div className="app-testo">
        {fatto ? (
          <Invito f={fatto} />
        ) : (
          <>
            <p className="etichetta secondario">Corso Roma 112 · fino alle 21.00</p>
            <h1 className="t-xl app-titolo">Su appuntamento</h1>
            <p className="corpo">Un&apos;ora con la boutique chiusa al pubblico. Scegliete cosa vi serve, il giorno e l&apos;ora: il resto lo prepariamo noi.</p>

            <fieldset className="blocco">
              <legend className="etichetta">Cosa vi serve</legend>
              <div className="servizi" role="radiogroup" aria-label="Servizio">
                {SERVIZI.map((x) => (
                  <button key={x.id} type="button" role="radio" aria-checked={servizio === x.id} className={`servizio${servizio === x.id ? " scelto" : ""}`} onClick={() => setServizio(x.id)}>
                    <span className="t-m">{x.nome}</span>
                    <span className="piccolo secondario">{x.riga}</span>
                    <span className="piccolo num">
                      {x.durata} minuti · {x.prezzo}
                    </span>
                  </button>
                ))}
              </div>
              <ul className="dettaglio-servizio piccolo secondario">
                {s.dettaglio.map((d) => (
                  <li key={d}>{d}</li>
                ))}
              </ul>
            </fieldset>

            {servizio === "prova" && (
              <fieldset className="blocco">
                <legend className="etichetta">
                  Capi da provare, {prova.length} di {MAX_PROVA}
                </legend>
                {prova.length ? (
                  <ul className="in-prova">
                    {prova.map((r) => {
                      const c = trovaCapo(r.slug);
                      if (!c) return null;
                      const f = fotoCapo(c.slug, "fronte");
                      return (
                        <li key={r.id}>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={`/_next/image?url=${encodeURIComponent(f.src)}&w=256&q=70`} alt="" width={48} height={68} />
                          <span>
                            <Link href={`/capi/${c.slug}`} className="t-s">
                              {c.nome}
                            </Link>
                            <br />
                            <span className="piccolo secondario">Taglia {r.taglia}</span>
                          </span>
                          <button type="button" className="azione" onClick={() => negozio.togliProva(r.id)}>
                            Togli
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <p className="piccolo secondario">Nessun capo ancora. Nella scheda di ogni capo c&apos;è «Prenota la prova»: scegliete la taglia e lo teniamo da parte.</p>
                )}
                {prova.length < MAX_PROVA && (
                  <Link href="/#collezione" className="azione">
                    Scegli dallo specchio <Freccia />
                  </Link>
                )}
              </fieldset>
            )}

            <fieldset className="blocco">
              <legend className="etichetta">Il giorno</legend>
              <div className="giorni" role="radiogroup" aria-label="Giorno">
                {giorni.map((d) => {
                  const [gs, n] = giornoBreve(d);
                  const iso = isoGiorno(d);
                  return (
                    <button key={iso} type="button" role="radio" aria-checked={giorno === iso} aria-label={giornoLungo(d)} className={`giorno${giorno === iso ? " scelto" : ""}`} onClick={() => { setGiorno(iso); setOra(null); }}>
                      <span className="etichetta">{gs}</span>
                      <span className="t-s">{n}</span>
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <fieldset className="blocco">
              <legend className="etichetta">L&apos;ora{g ? `, ${giornoLungo(g)}` : ""}</legend>
              <div className="ore" role="radiogroup" aria-label="Ora">
                {g &&
                  fasceDelGiorno(g).map((o) => {
                    const pieno = occupata(g, o);
                    return (
                      <button key={o} type="button" role="radio" aria-checked={ora === o} disabled={pieno} className={`ora${ora === o ? " scelto" : ""}`} onClick={() => setOra(o)}>
                        ore {o}
                        {FASCE_SERA.has(o) && <span className="piccolo secondario"> a boutique chiusa</span>}
                        {pieno && <span className="sr"> (già preso)</span>}
                      </button>
                    );
                  })}
              </div>
            </fieldset>

            <fieldset className="blocco app-dati">
              <legend className="etichetta">Per l&apos;invito</legend>
              <label className="campo">
                <span>Nome e cognome</span>
                <input value={nome} onChange={(e) => setNome(e.target.value)} autoComplete="name" />
              </label>
              <label className="campo">
                <span>Telefono o email</span>
                <input value={recapito} onChange={(e) => setRecapito(e.target.value)} autoComplete="email" />
              </label>
              <label className="campo">
                <span>Una nota, se volete</span>
                <textarea rows={2} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Taglia, occasione, un capo che avete visto" maxLength={240} />
              </label>
            </fieldset>

            <div className="app-conferma">
              <button type="button" className="fascia" onClick={conferma}>
                <span>Conferma l&apos;appuntamento</span>
                <span>{ora ? `ore ${ora}` : ""}</span>
              </button>
              <p className="piccolo avviso" role="status" aria-live="polite">
                {errore}
              </p>
              <p className="piccolo secondario">
                Preferite scrivere?{" "}
                <a className="azione" href={MAISON.whatsapp(`Buongiorno ${MAISON.consulente}, vorrei un appuntamento per ${s.nome.toLowerCase()}.`)} target="_blank" rel="noopener noreferrer">
                  WhatsApp con {MAISON.consulente}
                </a>
              </p>
              <p className="piccolo secondario">{MAISON.notaDemo}</p>
            </div>
          </>
        )}
        <Badge inLinea />
      </div>
    </main>
  );
}

/** La conferma è un invito: cartoncino, testo centrato, poche righe. */
function Invito({ f }: { f: Fatto }) {
  const quando = `${giornoLungo(f.giorno)}, ore ${f.ora}`;
  const ics = () =>
    scaricaIcs({
      titolo: `GRUCCIA · ${f.servizio.nome}`,
      inizio: conOra(f.giorno, f.ora),
      minuti: f.servizio.durata,
      luogo: `${MAISON.via}, ${MAISON.cap} ${MAISON.citta}`,
      note: `${f.servizio.riga} Codice ${f.codice}. ${f.capi.length ? `In prova: ${f.capi.join(", ")}.` : ""} Demo Apex Media: appuntamento non reale.`,
      uid: f.codice,
    });
  const wa = MAISON.whatsapp(`Buongiorno ${MAISON.consulente}, sono ${f.nome}: ho prenotato ${f.servizio.nome.toLowerCase()} per ${quando} (codice ${f.codice}).`);
  return (
    <div className="invito-box">
      <article className="invito">
        <p className="etichetta invito-testa">GRUCCIA</p>
        <p className="piccolo secondario">ha il piacere di ricevere</p>
        <p className="t-l invito-nome">{f.nome}</p>
        <p className="piccolo secondario">per</p>
        <p className="t-m">{f.servizio.nome}</p>
        <p className="etichetta invito-quando">{quando}</p>
        {f.capi.length > 0 && <p className="piccolo secondario">In camerino: {f.capi.join(", ")}</p>}
        <p className="piccolo">
          {MAISON.via} · {MAISON.citta}
        </p>
        <p className="etichetta secondario">{f.codice}</p>
      </article>
      <div className="invito-azioni">
        <button type="button" className="fascia" onClick={ics}>
          <span>Aggiungi al calendario</span>
          <span className="piccolo">.ics</span>
        </button>
        <a className="azione" href={wa} target="_blank" rel="noopener noreferrer">
          Scrivi a {MAISON.consulente} su WhatsApp <Freccia />
        </a>
        <Link href="/#collezione" className="azione">
          Torna allo specchio
        </Link>
        <p className="piccolo secondario">{MAISON.notaDemo}</p>
      </div>
    </div>
  );
}
