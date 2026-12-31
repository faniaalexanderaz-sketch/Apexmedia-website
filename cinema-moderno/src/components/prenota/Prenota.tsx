"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { filmDa } from "@data/film";
import { ETICHETTA } from "@data/programma";
import { SALA, TARIFFE } from "@data/sala";
import { programma, proiezioneDa, type Proiezione } from "@/lib/programma";
import { MAX_POSTI, occupati as occupatiDi, type Posto } from "@/lib/posti";
import { biglietti as tuttiBiglietti, nuovoCodice, postiMiei, salvaBiglietto, salvaTessera, tessere, type Biglietto, type Tessera } from "@/lib/cassa";
import { creaIcs, scarica } from "@/lib/ics";
import { dataLunga, euro, nomeGiorno, nomeMese } from "@/lib/tempo";
import Locandina from "../Locandina";
import { Codice } from "../Tessera";
import Pianta from "./Pianta";
import Vista from "./Vista";
import { useAdesso } from "../contesto";

type Tariffa = "intero" | "ridotto" | "cineforum" | "dieci";
const PASSI = ["Spettacolo", "Posti", "Dati", "Biglietto"];

export default function Prenota({ proiezione, modo, chiudi }: { proiezione?: string; modo: "biglietti" | "dieci"; chiudi: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const giorni = useMemo(() => programma(), []);
  const [scelta, setScelta] = useState<Proiezione | undefined>(() => (proiezione ? proiezioneDa(proiezione) : undefined));
  const [passo, setPasso] = useState(modo === "dieci" ? -1 : proiezione ? 1 : 0);
  const [giorno, setGiorno] = useState(() => scelta?.giorno.iso ?? giorni[0].giorno.iso);
  const [posti, setPosti] = useState<Map<string, Tariffa>>(new Map());
  const [carrozzina, setCarrozzina] = useState(false);
  const [guardato, setGuardato] = useState<Posto | null>(null);
  const [ultimo, setUltimo] = useState<Posto | null>(null);
  const [avviso, setAvviso] = useState("");
  const [fatto, setFatto] = useState<Biglietto | null>(null);
  const [dieci, setDieci] = useState<Tessera | null>(null);
  const adesso = useAdesso();

  const esci = () => {
    const el = ref.current;
    if (!el) return chiudi();
    const ridotto = matchMedia("(prefers-reduced-motion: reduce)").matches;
    gsap.to(el, { yPercent: 100, duration: ridotto ? 0 : 0.4, ease: "power3.in", onComplete: chiudi });
  };

  // entrata: la biglietteria sale da sotto le poltrone
  useEffect(() => {
    const el = ref.current!;
    const ridotto = matchMedia("(prefers-reduced-motion: reduce)").matches;
    gsap.fromTo(el, { yPercent: 100 }, { yPercent: 0, duration: ridotto ? 0 : 0.6, ease: "expo.out", clearProps: "transform" });
    el.querySelector<HTMLElement>(".pr-chiudi")?.focus({ preventScroll: true });
    const esc = (e: KeyboardEvent) => e.key === "Escape" && esci();
    addEventListener("keydown", esc);
    return () => removeEventListener("keydown", esc);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);


  const film = scelta ? filmDa(scelta.film) : null;
  const cineforum = scelta?.tipo === "cineforum";
  const occ = useMemo(() => {
    if (!scelta) return new Set<string>();
    const s = occupatiDi(scelta.id);
    postiMiei(scelta.id).forEach((id) => s.add(id));
    return s;
  }, [scelta]);
  const liberi = scelta ? 180 - occ.size : 0;
  const miaDieci = tessere().find((t) => t.tipo === "dieci" && (t.ingressi ?? 0) > 0);

  const prezzo = (t: Tariffa) => (t === "dieci" ? 0 : TARIFFE[t].prezzo);
  const totale = [...posti.values()].reduce((s, t) => s + prezzo(t), 0);

  const scegliSpettacolo = (p: Proiezione) => {
    setScelta(p);
    setPosti(new Map());
    setPasso(1);
  };

  const tocca = (p: Posto) => {
    setUltimo(p);
    setPosti((m) => {
      const n = new Map(m);
      if (n.has(p.id)) n.delete(p.id);
      else if (n.size >= MAX_POSTI) {
        setAvviso(`Al massimo ${MAX_POSTI} posti per volta: per un gruppo più grande scrivi a ${SALA.email}.`);
        return m;
      } else n.set(p.id, cineforum ? "cineforum" : "intero");
      setAvviso("");
      return n;
    });
  };

  const conferma = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!scelta || !film) return;
    const fd = new FormData(e.currentTarget);
    const nome = String(fd.get("nome") || "").trim();
    const pagamento = String(fd.get("pagamento") || "simulato") as "simulato" | "cassa" | "dieci";
    if (nome.length < 2) {
      setAvviso("Scrivi un nome: in cassa cerchiamo i biglietti così.");
      return;
    }
    const usaDieci = pagamento === "dieci" && miaDieci && (miaDieci.ingressi ?? 0) >= posti.size;
    const righe = [...posti.entries()].map(([id, t]) => {
      const tar: Tariffa = usaDieci ? "dieci" : t;
      return { id, tariffa: tar, prezzo: prezzo(tar) };
    });
    if (usaDieci && miaDieci) salvaTessera({ ...miaDieci, ingressi: (miaDieci.ingressi ?? 0) - posti.size });
    const b: Biglietto = {
      codice: nuovoCodice("CM"),
      proiezione: scelta.id,
      film: film.id,
      inizio: scelta.inizio,
      ora: scelta.ora,
      data: scelta.giorno.iso,
      posti: righe,
      totale: righe.reduce((s, r) => s + r.prezzo, 0),
      nome,
      pagamento: pagamento === "cassa" ? "cassa" : "simulato",
      creato: Date.now(),
    };
    salvaBiglietto(b);
    setFatto(b);
    setAvviso("");
    setPasso(3);
  };

  const compraDieci = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const nome = String(new FormData(e.currentTarget).get("nome") || "").trim();
    if (nome.length < 2) return setAvviso("Scrivi il nome da stampare sulla tessera.");
    const t: Tessera = { codice: nuovoCodice("DIECI"), tipo: "dieci", nome, creato: Date.now(), ingressi: 10 };
    salvaTessera(t);
    setDieci(t);
    setAvviso("");
  };

  const ics = () => {
    if (!fatto || !film) return;
    scarica(
      `cinema-moderno-${fatto.codice}.ics`,
      creaIcs({
        uid: fatto.codice,
        inizio: fatto.inizio,
        minuti: film.durata + 10,
        titolo: `${film.titolo} · Cinema Moderno`,
        luogo: `${SALA.nome}, ${SALA.indirizzo}, ${SALA.cap} ${SALA.citta}`,
        descrizione: `Posti ${fatto.posti.map((p) => p.id).join(", ")} · codice ${fatto.codice}. Demo Apex Media: biglietto non valido.`,
      }),
    );
  };

  const giornata = giorni.find((g) => g.giorno.iso === giorno) ?? giorni[0];
  const vecchi = tuttiBiglietti().filter((b) => b.inizio > adesso && b.codice !== fatto?.codice);

  return (
    <div className="prenota" ref={ref} role="dialog" aria-modal="true" aria-label="Biglietteria">
      <header className="pr-testa">
        <p className="pr-marchio">Cinema Moderno</p>
        {passo >= 0 && (
          <ol className="pr-passi" aria-label="Passaggi">
            {PASSI.map((p, i) => (
              <li key={p} className={i === passo ? "ora" : i < passo ? "fatto" : ""} aria-current={i === passo ? "step" : undefined}>
                {p}
              </li>
            ))}
          </ol>
        )}
        <button className="pr-chiudi" onClick={esci}>
          Chiudi <kbd>Esc</kbd>
        </button>
      </header>

      {passo === -1 && (
        <div className="pr-corpo pr-dieci">
          <div className="pr-sinistra">
            <h2 className="titolo-l">Tessera 10 ingressi</h2>
            <p className="testo">
              Dieci film a {euro(TARIFFE.dieci.prezzo)}, cioè {euro(TARIFFE.dieci.prezzo / 10)} l&apos;uno. Vale dodici mesi, su tutti gli spettacoli, e si può usare anche in due la stessa sera. Quando prenoti il posto la scegli come pagamento.
            </p>
            {!dieci ? (
              <form onSubmit={compraDieci} className="pr-modulo" noValidate>
                <label>
                  <span>Nome sulla tessera</span>
                  <input name="nome" autoComplete="name" required onChange={() => setAvviso("")} />
                </label>
                {avviso && (
                  <p className="errore" role="alert">
                    {avviso}
                  </p>
                )}
                <button className="bottone" type="submit">
                  Compra <span>{euro(TARIFFE.dieci.prezzo)}</span>
                </button>
                <p className="piccolo">Demo: nessun dato inviato, nessun pagamento.</p>
              </form>
            ) : (
              <div className="pr-modulo">
                <p className="testo">Fatto. Ora la trovi tra i metodi di pagamento quando scegli il posto.</p>
                <button className="bottone" onClick={() => setPasso(0)}>
                  Scegli uno spettacolo
                </button>
              </div>
            )}
          </div>
          <div className="pr-destra">
            <div className="carta-dieci">
              <div className="cs-testa">
                <span>Cinema Moderno</span>
                <span>10 ingressi</span>
              </div>
              <div className="buchi" aria-label="Dieci caselle da timbrare">
                {Array.from({ length: 10 }, (_, i) => (
                  <span key={i}>{i + 1}</span>
                ))}
              </div>
              <p className="cs-nome">{dieci?.nome ?? "Il tuo nome"}</p>
              <span className="cs-codice">{dieci?.codice ?? "DIECI-·······"}</span>
              <span className="cs-demo">Demo · non valida</span>
            </div>
          </div>
        </div>
      )}

      {passo === 0 && (
        <div className="pr-corpo">
          <div className="pr-sinistra">
            <h2 className="titolo-m">Che giorno?</h2>
            <div className="pr-giorni" role="tablist" aria-label="Giorni">
              {giorni.map((g) => (
                <button key={g.giorno.iso} role="tab" aria-selected={g.giorno.iso === giorno} className={g.giorno.iso === giorno ? "su" : ""} onClick={() => setGiorno(g.giorno.iso)}>
                  <span>{nomeGiorno(g.giorno)}</span>
                  <strong>{g.giorno.d}</strong>
                  <span>{nomeMese(g.giorno)}</span>
                </button>
              ))}
            </div>
            <h2 className="titolo-m">Che spettacolo?</h2>
            {giornata.nota && <p className="piccolo">{giornata.nota}</p>}
            <ul className="pr-spettacoli">
              {giornata.spettacoli.map((s) => {
                const f = filmDa(s.film);
                const passato = s.inizio < adesso;
                return (
                  <li key={s.id}>
                    <button className="spettacolo" disabled={passato} onClick={() => scegliSpettacolo(s)} onMouseEnter={() => !passato && setScelta(s)} onFocus={() => !passato && setScelta(s)}>
                      <span className="ora">{s.ora}</span>
                      <span className="sp-titolo">{f.titolo}</span>
                      <span className="sp-tipo">
                        {passato ? "Già iniziato" : `${ETICHETTA[s.tipo]} · ${f.durata} minuti · ${s.tipo === "cineforum" ? "5\u00a0€" : "da 6\u00a0€"}`}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
          <div className="pr-destra"><Locandina film={film ?? filmDa(giornata.spettacoli[0].film)} sizes="(max-width: 760px) 70vw, 26vw" className="pr-locandina" /></div>
        </div>
      )}

      {passo === 1 && scelta && film && (
        <div className="pr-corpo pr-posti">
          <div className="pr-quale">
            <h2 className="titolo-m">{film.titolo}</h2>
            <p>
              {dataLunga(scelta.giorno)}, ore {scelta.ora}. {liberi} posti liberi.{" "}
              <button className="link" onClick={() => setPasso(0)}>
                Cambia spettacolo
              </button>
            </p>
          </div>
          <div className="pr-sinistra">
            <label className="spunta">
              <input type="checkbox" checked={carrozzina} onChange={(e) => setCarrozzina(e.target.checked)} />
              <span>Mi serve uno spazio per carrozzina (fila L, ingresso a raso)</span>
            </label>
            <Vista posto={guardato ?? ultimo} film={film} />
            {posti.size > 0 && (
              <ul className="pr-righe" aria-label="Posti scelti">
                {[...posti.entries()].map(([id, t]) => (
                  <li key={id}>
                    <span className="ora">{id}</span>
                    {cineforum ? (
                      <span>Cineforum</span>
                    ) : (
                      <select
                        aria-label={`Tariffa per il posto ${id}`}
                        value={t}
                        onChange={(e) => setPosti((m) => new Map(m).set(id, e.target.value as Tariffa))}
                      >
                        <option value="intero">Intero · 8 €</option>
                        <option value="ridotto">Ridotto · 6 € (under 26, over 65)</option>
                      </select>
                    )}
                    <span className="prezzo">{euro(prezzo(t))}</span>
                    <button className="link" aria-label={`Togli il posto ${id}`} onClick={() => setPosti((m) => { const n = new Map(m); n.delete(id); return n; })}>
                      togli
                    </button>
                  </li>
                ))}
              </ul>
            )}
            {avviso && (
              <p className="errore" role="alert">
                {avviso}
              </p>
            )}
            <div className="pr-totale pr-fisso">
              <span>
                {posti.size === 0 ? "Tocca una poltrona libera, fino a " + MAX_POSTI : posti.size} {posti.size === 0 ? "" : posti.size === 1 ? "posto" : "posti"}
              </span>
              <strong>{euro(totale)}</strong>
              <button className="bottone" disabled={posti.size === 0} onClick={() => setPasso(2)}>
                Avanti
              </button>
            </div>
          </div>
          <div className="pr-destra">
            <Pianta occupati={occ} scelti={new Set(posti.keys())} carrozzina={carrozzina} tocca={tocca} guarda={setGuardato} />
          </div>
        </div>
      )}

      {passo === 2 && scelta && film && (
        <div className="pr-corpo">
          <form className="pr-sinistra pr-modulo" onSubmit={conferma} noValidate>
            <button type="button" className="link indietro" onClick={() => setPasso(1)}>
              Cambia posti
            </button>
            <h2 className="titolo-m">A che nome?</h2>
            <label>
              <span>Nome e cognome</span>
              <input name="nome" autoComplete="name" required onChange={() => setAvviso("")} />
            </label>
            <label>
              <span>Email (facoltativa: è una demo, non scriviamo a nessuno)</span>
              <input name="email" type="email" autoComplete="email" />
            </label>
            <fieldset>
              <legend>Come paghi</legend>
              <label className="spunta">
                <input type="radio" name="pagamento" value="simulato" defaultChecked />
                <span>Adesso, pagamento simulato</span>
              </label>
              <label className="spunta">
                <input type="radio" name="pagamento" value="cassa" />
                <span>In cassa, entro 15 minuti dall&apos;inizio</span>
              </label>
              {miaDieci && (miaDieci.ingressi ?? 0) >= posti.size && (
                <label className="spunta">
                  <input type="radio" name="pagamento" value="dieci" />
                  <span>
                    Con la tessera 10 ingressi (ne restano {miaDieci.ingressi})
                  </span>
                </label>
              )}
            </fieldset>
            {avviso && (
              <p className="errore" role="alert">
                {avviso}
              </p>
            )}
            <div className="pr-totale">
              <span>
                {film.titolo} · {scelta.ora} · {[...posti.keys()].join(", ")}
              </span>
              <strong>{euro(totale)}</strong>
              <button className="bottone" type="submit">
                Conferma
              </button>
            </div>
            <p className="piccolo">Demo: nessun dato inviato, nessun pagamento.</p>
          </form>
          <div className="pr-destra">
            <Locandina film={film} sizes="(max-width: 760px) 70vw, 26vw" className="pr-locandina" />
          </div>
        </div>
      )}

      {passo === 3 && fatto && film && scelta && (
        <div className="pr-corpo pr-fatto">
          <div className="pr-sinistra">
            <h2 className="titolo-l">Buona visione</h2>
            <p className="testo">
              {fatto.pagamento === "cassa"
                ? `Ritira e paga in cassa entro le ${scelta.ora} meno un quarto, dicendo il codice.`
                : "Mostra il codice all'ingresso: lo strappiamo noi, il biglietto vero non serve."}{" "}
              Il biglietto resta salvato in questo browser.
            </p>
            <div className="azioni">
              <button className="bottone" onClick={ics}>
                Aggiungi al calendario <span>.ics</span>
              </button>
              <button className="link" onClick={esci}>
                Torna al programma
              </button>
            </div>
            {vecchi.length > 0 && (
              <div className="pr-vecchi">
                <p className="etichetta">Gli altri tuoi biglietti</p>
                <ul>
                  {vecchi.slice(0, 4).map((b) => (
                    <li key={b.codice}>
                      <span className="ora">{b.ora}</span> {filmDa(b.film).titolo} · {b.data.split("-").reverse().slice(0, 2).join("/")} · {b.posti.map((p) => p.id).join(", ")}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <p className="piccolo">Demo: nessun dato inviato, nessun pagamento. Il biglietto non è valido.</p>
          </div>
          <div className="pr-destra">
            <article className="biglietto" aria-label="Biglietto digitale">
              <div className="bi-corpo">
                <p className="bi-sala">Cinema Moderno · {SALA.indirizzo}</p>
                <p className="bi-film">{film.titolo}</p>
                <dl>
                  <div>
                    <dt>Giorno</dt>
                    <dd>{dataLunga(scelta.giorno)}</dd>
                  </div>
                  <div>
                    <dt>Ore</dt>
                    <dd>{scelta.ora}</dd>
                  </div>
                  <div>
                    <dt>Posti</dt>
                    <dd>{fatto.posti.map((p) => p.id).join(" ")}</dd>
                  </div>
                  <div>
                    <dt>Totale</dt>
                    <dd>{euro(fatto.totale)}</dd>
                  </div>
                </dl>
                <p className="bi-nome">{fatto.nome}</p>
              </div>
              <div className="bi-matrice">
                <Codice seme={fatto.codice} />
                <span>{fatto.codice}</span>
                <span className="cs-demo">Demo</span>
              </div>
            </article>
          </div>
        </div>
      )}
    </div>
  );
}
