"use client";

/* eslint-disable @next/next/no-img-element -- anteprime locali (blob:), non passano dall'ottimizzatore */
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { codice } from "@/lib/agenda";
import { useStato } from "./Stato";
import { Titolo } from "./Tipo";

type Anteprima = { url: string; nome: string };
const STORIA = ["Henné", "Decolorazione", "Permanente", "Cheratina o lisciante"];

function Caricatore({ id, etichetta, aiuto, max, foto, setFoto }: { id: string; etichetta: string; aiuto: string; max: number; foto: Anteprima[]; setFoto: (f: Anteprima[]) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [errore, setErrore] = useState("");
  const aggiungi = (files: FileList | null) => {
    if (!files) return;
    const nuove = [...files].filter((f) => f.type.startsWith("image/"));
    if (nuove.length < files.length) setErrore("Uno dei file non è un'immagine: usa JPG, PNG o HEIC.");
    else setErrore("");
    const spazio = max - foto.length;
    if (nuove.length > spazio) setErrore(`Puoi caricarne al massimo ${max}. Abbiamo tenuto le prime ${spazio}.`);
    setFoto([...foto, ...nuove.slice(0, spazio).map((f) => ({ url: URL.createObjectURL(f), nome: f.name }))]);
    if (input.current) input.current.value = "";
  };
  return (
    <div className="campo caricatore">
      <p className="campo-label" id={`${id}-l`}>
        {etichetta}
      </p>
      <p className="campo-aiuto" id={`${id}-a`}>
        {aiuto}
      </p>
      <div className="anteprime">
        {foto.map((f, i) => (
          <figure key={f.url} className="anteprima">
            <img src={f.url} alt={`Anteprima: ${f.nome}`} />
            <button
              type="button"
              className="anteprima-togli"
              onClick={() => {
                URL.revokeObjectURL(f.url);
                setFoto(foto.filter((_, k) => k !== i));
              }}
            >
              Togli
            </button>
          </figure>
        ))}
        {foto.length < max && (
          <label className="anteprima anteprima--vuota" htmlFor={id}>
            <span>+ Aggiungi foto</span>
          </label>
        )}
      </div>
      <input ref={input} id={id} type="file" accept="image/*" multiple={max > 1} className="sr-only" aria-labelledby={`${id}-l`} aria-describedby={`${id}-a`} onChange={(e) => aggiungi(e.target.files)} />
      {errore && (
        <p className="campo-errore" role="alert">
          {errore}
        </p>
      )}
    </div>
  );
}

export function Consulenza() {
  const { colore, salvaColore, aggiungiConsulenza, apriCassetto, pronto } = useStato();
  const [mie, setMie] = useState<Anteprima[]>([]);
  const [ispira, setIspira] = useState<Anteprima[]>([]);
  const [storia, setStoria] = useState<string[]>([]);
  const [quando, setQuando] = useState("");
  const [desiderio, setDesiderio] = useState("");
  const [nome, setNome] = useState("");
  const [contatto, setContatto] = useState("");
  const [errori, setErrori] = useState<Record<string, string>>({});
  const [inviata, setInviata] = useState<string | null>(null);
  const tutte = useRef<Anteprima[]>([]);
  useEffect(() => {
    tutte.current = [...mie, ...ispira];
  }, [mie, ispira]);
  useEffect(() => () => tutte.current.forEach((f) => URL.revokeObjectURL(f.url)), []);

  const valida = () => {
    const e: Record<string, string> = {};
    if (!mie.length) e.foto = "Aggiungi almeno una foto dei tuoi capelli, alla luce del giorno se puoi.";
    if (nome.trim().length < 2) e.nome = "Scrivi il tuo nome.";
    const c = contatto.replace(/\s/g, "");
    if (!c) e.contatto = "Scrivi un cellulare o un'email: lì ti mandiamo il preventivo.";
    else if (!/^(\+39)?3\d{8,9}$/.test(c) && !/^[^@]+@[^@]+\.[a-z]{2,}$/i.test(c)) e.contatto = "Non sembra né un cellulare né un'email. Controlla e riprova.";
    return e;
  };

  if (inviata)
    return (
      <div className="consulenza-fatta" role="status">
        <p className="etichetta">Richiesta {inviata}</p>
        <Titolo as="h2" className="titolo--xl titolo--subito" parti={["Ti rispondiamo entro ", { em: "24 ore" }, " con un preventivo."]} />
        <p className="occhiello">
          Le guarda Giulia insieme a chi farà il lavoro. Se serve vederti dal vivo ti proponiamo quindici minuti allo specchio, gratis.
        </p>
        <p className="demo-nota">Demo: nessuna richiesta è stata inviata e le foto non hanno mai lasciato il tuo browser.</p>
        <div className="conferma-azioni">
          <button className="bottone bottone--rame" onClick={() => apriCassetto({ servizi: ["consulenza"] })}>
            Prenota la consulenza in salone
          </button>
          <Link className="link" href="/">
            Torna alla rivista
          </Link>
        </div>
      </div>
    );

  return (
    <form
      className="consulenza-modulo"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        const er = valida();
        setErrori(er);
        if (Object.keys(er).length) {
          requestAnimationFrame(() => document.querySelector<HTMLElement>(".consulenza-modulo [aria-invalid='true'], .consulenza-modulo .caricatore input")?.focus());
          return;
        }
        const cod = codice(`${nome}|${Date.now()}`).replace("N9-", "C9-");
        aggiungiConsulenza({ codice: cod, creata: Date.now(), nome: nome.trim(), foto: mie.length + ispira.length, colore: colore?.titolo });
        setInviata(cod);
        window.scrollTo({ top: 0 });
      }}
    >
      <p className="privacy-demo">
        <strong>Le foto restano qui.</strong> In questa demo le immagini si vedono solo nel tuo browser: non vengono caricate né inviate da nessuna parte.
      </p>

      {pronto && colore && (
        <div className="allegato">
          <p className="etichetta">Allegato da “Trova il tuo colore”</p>
          <p className="allegato-titolo">{colore.titolo}</p>
          <p className="allegato-frase">{colore.frase}</p>
          <button type="button" className="link" onClick={() => salvaColore(null)}>
            Togli l&apos;allegato
          </button>
        </div>
      )}

      <Caricatore id="foto-mie" etichetta="I tuoi capelli oggi (1–3 foto)" aiuto="Davanti, dietro e un dettaglio della radice. Luce naturale, niente filtri." max={3} foto={mie} setFoto={setMie} />
      {errori.foto && (
        <p className="campo-errore" role="alert">
          {errori.foto}
        </p>
      )}
      <Caricatore id="foto-ispira" etichetta="Un'ispirazione (facoltativa)" aiuto="Uno screenshot va benissimo. Ci dice la direzione, non la copia." max={1} foto={ispira} setFoto={setIspira} />

      <fieldset className="campo">
        <legend className="campo-label">Cosa hanno già passato i tuoi capelli?</legend>
        <p className="campo-aiuto">Negli ultimi due anni. Cambia molto quello che si può fare.</p>
        <div className="spunte">
          {STORIA.map((s) => (
            <label key={s} className="spunta">
              <input type="checkbox" checked={storia.includes(s)} onChange={() => setStoria((x) => (x.includes(s) ? x.filter((y) => y !== s) : [...x, s]))} />
              <span>{s}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="campo">
        <label htmlFor="c-quando">L&apos;ultimo colore o trattamento</label>
        <select id="c-quando" value={quando} onChange={(e) => setQuando(e.target.value)}>
          <option value="">Scegli</option>
          <option>Meno di 3 mesi fa</option>
          <option>Tra 3 e 12 mesi fa</option>
          <option>Più di un anno fa</option>
          <option>Mai fatto</option>
        </select>
      </div>

      <div className="campo">
        <label htmlFor="c-vuoi">Dicci cosa vuoi</label>
        <textarea id="c-vuoi" rows={4} value={desiderio} onChange={(e) => setDesiderio(e.target.value)} placeholder="Es. più chiara ma senza giallo, e che regga tre mesi" />
      </div>

      <div className="campi-due">
        <div className="campo">
          <label htmlFor="c-nome">Nome</label>
          <input id="c-nome" autoComplete="name" value={nome} onChange={(e) => setNome(e.target.value)} aria-invalid={!!errori.nome} aria-describedby={errori.nome ? "c-nome-e" : undefined} />
          {errori.nome && (
            <p className="campo-errore" id="c-nome-e">
              {errori.nome}
            </p>
          )}
        </div>
        <div className="campo">
          <label htmlFor="c-contatto">Cellulare o email</label>
          <input id="c-contatto" value={contatto} onChange={(e) => setContatto(e.target.value)} aria-invalid={!!errori.contatto} aria-describedby={errori.contatto ? "c-contatto-e" : undefined} />
          {errori.contatto && (
            <p className="campo-errore" id="c-contatto-e">
              {errori.contatto}
            </p>
          )}
        </div>
      </div>

      <button type="submit" className="bottone bottone--rame bottone--grande">
        Invia la richiesta
      </button>
      <p className="campo-aiuto">Ti rispondiamo entro 24 ore con un preventivo. Nessun impegno.</p>
    </form>
  );
}
