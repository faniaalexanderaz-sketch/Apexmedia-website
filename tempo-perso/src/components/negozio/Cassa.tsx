"use client";
import Link from "next/link";
import { useState } from "react";
import { carrello, euro, useCarrello, type Riga } from "@/lib/carrello";
import { codice, scaricaIcs } from "@/lib/ics";
import { BOTTEGA } from "@data/bottega";
import { Calendario, dataOra, dataLunga } from "../servizi/Calendario";
import "./cassa.css";

const PASSI = ["Consegna", "Dati", "Pagamento", "Conferma"];

export function Cassa() {
  const righe = useCarrello();
  const [passo, setPasso] = useState(0);
  const [consegna, setConsegna] = useState<"spedizione" | "ritiro">("spedizione");
  const [giorno, setGiorno] = useState("");
  const [fascia, setFascia] = useState("");
  const [dati, setDati] = useState({ nome: "", email: "", telefono: "", via: "", cap: "", citta: "" });
  const [pagamento, setPagamento] = useState("bonifico");
  const [errori, setErrori] = useState<Record<string, string>>({});
  const [ordine, setOrdine] = useState<{ codice: string; righe: Riga[]; totale: number } | null>(null);
  const totale = righe.reduce((s, r) => s + r.prezzo, 0);

  if (!ordine && righe.length === 0) {
    return (
      <main className="cassa avorio-page">
        <header className="k-testa">
          <h1 className="t-xl">Niente da pagare.</h1>
          <p className="corpo">Il carrello è vuoto.</p>
          <div className="azioni-k"><Link href="/collezione" className="corona-btn nero"><span className="tacche" /> La collezione</Link></div>
        </header>
      </main>
    );
  }

  const valida = () => {
    const e: Record<string, string> = {};
    if (passo === 0 && consegna === "ritiro" && (!giorno || !fascia)) e.giorno = "Scegli giorno e ora del ritiro.";
    if (passo === 1) {
      if (dati.nome.trim().length < 3) e.nome = "Scrivi nome e cognome.";
      if (!/^\S+@\S+\.\S+$/.test(dati.email)) e.email = "Serve un'email valida per la ricevuta.";
      if (dati.telefono.replace(/\D/g, "").length < 8) e.telefono = "Serve per il corriere o per avvisarti.";
      if (consegna === "spedizione") {
        if (dati.via.trim().length < 4) e.via = "Indirizzo di consegna.";
        if (!/^\d{5}$/.test(dati.cap)) e.cap = "CAP di 5 cifre.";
        if (dati.citta.trim().length < 2) e.citta = "Città.";
      }
    }
    setErrori(e);
    return Object.keys(e).length === 0;
  };
  const avanti = () => {
    if (!valida()) return;
    if (passo === 2) {
      const o = { codice: codice("TP"), righe, totale };
      setOrdine(o);
      carrello.svuota();
      try {
        localStorage.setItem("tempo-perso:ultimo-ordine", JSON.stringify({ ...o, consegna, giorno, fascia }));
      } catch {}
    }
    setPasso((p) => p + 1);
    window.scrollTo({ top: 0 });
  };
  const campo = (k: keyof typeof dati, etichetta: string, tipo = "text", auto = "", largo = false) => (
    <label className={`campo ${largo ? "largo" : ""}`}>
      <span>{etichetta}</span>
      <input type={tipo} value={dati[k]} autoComplete={auto} onChange={(e) => setDati({ ...dati, [k]: e.target.value })} aria-invalid={!!errori[k]} />
      {errori[k] && <em className="errore">{errori[k]}</em>}
    </label>
  );

  return (
    <main className="cassa avorio-page">
      <header className="k-testa">
        <p className="mono">Cassa · {passo < 3 ? `${righe.length} ${righe.length === 1 ? "orologio" : "orologi"} · ${euro(totale)}` : "ordine confermato"}</p>
        <h1 className="t-l">{["Come lo vuoi ricevere?", "A chi lo consegniamo?", "Come preferisci pagare?", "Fatto. È sul banco."][passo]}</h1>
      </header>
      <ol className="passi mono" aria-label="Passi">
        {PASSI.map((p, i) => (
          <li key={p} className={i === passo ? "on" : i < passo ? "fatto" : ""} aria-current={i === passo ? "step" : undefined}>{String(i + 1).padStart(2, "0")} · {p}</li>
        ))}
      </ol>

      {passo === 0 && (
        <div className="modulo">
          <div className="scelta">
            <label>
              <input type="radio" name="consegna" checked={consegna === "spedizione"} onChange={() => setConsegna("spedizione")} />
              <span><span className="t-m">Spedizione assicurata</span><br /><span className="corpo-s">Corriere espresso, consegna con firma in 24–48 ore. Scatola anonima, senza marchi fuori.</span></span>
              <span className="mono">gratis</span>
            </label>
            <label>
              <input type="radio" name="consegna" checked={consegna === "ritiro"} onChange={() => setConsegna("ritiro")} />
              <span><span className="t-m">Ritiro in bottega</span><br /><span className="corpo-s">Via San Lorenzo 27. Accorciamo il bracciale o regoliamo il cinturino al tuo polso, in dieci minuti.</span></span>
              <span className="mono">gratis</span>
            </label>
          </div>
          {consegna === "ritiro" && (
            <div className="campo">
              <span>Quando passi? Pronto dal quinto giorno lavorativo</span>
              <Calendario giorno={giorno} fascia={fascia} onGiorno={(g) => { setGiorno(g); setFascia(""); }} onFascia={setFascia} />
              {errori.giorno && <em className="errore">{errori.giorno}</em>}
            </div>
          )}
          <div className="avanti">
            <button className="corona-btn nero" onClick={avanti}><span className="tacche" /> Continua</button>
            <Link href="/carrello" className="mono filo indietro">Torna al carrello</Link>
          </div>
        </div>
      )}

      {passo === 1 && (
        <div className="modulo">
          <div className="campi">
            {campo("nome", "Nome e cognome", "text", "name", true)}
            {campo("email", "Email", "email", "email")}
            {campo("telefono", "Telefono", "tel", "tel")}
            {consegna === "spedizione" && (
              <>
                {campo("via", "Via e numero civico", "text", "street-address", true)}
                {campo("cap", "CAP", "text", "postal-code")}
                {campo("citta", "Città", "text", "address-level2")}
              </>
            )}
          </div>
          <div className="avanti">
            <button className="corona-btn nero" onClick={avanti}><span className="tacche" /> Continua</button>
            <button className="mono filo indietro" onClick={() => setPasso(0)}>Indietro</button>
          </div>
        </div>
      )}

      {passo === 2 && (
        <div className="modulo">
          <div className="scelta">
            {[
              ["bonifico", "Bonifico bancario", "Ti mandiamo gli estremi per email. Spediamo all'accredito."],
              ...(consegna === "ritiro" ? [["bottega", "Paghi in bottega", "Carta o bancomat al ritiro, dopo averlo provato al polso."]] : [["contrassegno", "Contrassegno assicurato", "Paghi al corriere con carta, alla consegna."]]),
            ].map(([id, t, n]) => (
              <label key={id}>
                <input type="radio" name="pag" checked={pagamento === id} onChange={() => setPagamento(id)} />
                <span><span className="t-m">{t}</span><br /><span className="corpo-s">{n}</span></span>
                <span />
              </label>
            ))}
          </div>
          <p className="mono demo-nota">Demo: nessun dato viene inviato, nessun pagamento. Qui non ti chiediamo mai i dati della carta.</p>
          <dl className="mono-m" style={{ display: "grid", gap: 8 }}>
            {righe.map((r) => (
              <div key={r.id} style={{ display: "flex", justifyContent: "space-between" }}><dt>{r.nome} · {r.coloreNome}</dt><dd className="cifre">{euro(r.prezzo)}</dd></div>
            ))}
            <div style={{ display: "flex", justifyContent: "space-between", borderTop: "1px solid", paddingTop: 10 }}><dt>Totale, IVA e spedizione incluse</dt><dd className="cifre">{euro(totale)}</dd></div>
          </dl>
          <div className="avanti">
            <button className="corona-btn nero" onClick={avanti}><span className="tacche" /> Conferma l&apos;ordine · {euro(totale)}</button>
            <button className="mono filo indietro" onClick={() => setPasso(1)}>Indietro</button>
          </div>
        </div>
      )}

      {passo === 3 && ordine && (
        <div className="conferma">
          <p className="mono">Codice ordine</p>
          <p className="codice">{ordine.codice}</p>
          <p className="corpo">
            Grazie {dati.nome.split(" ")[0]}. Ora {ordine.righe.length > 1 ? "i tuoi orologi passano" : "il tuo orologio passa"} al banco: ultima regolazione,
            {ordine.righe.some((r) => r.incisione) ? " incisione al pantografo," : ""} certificato con i dati del cronocomparatore.{" "}
            {consegna === "ritiro"
              ? `Ti aspettiamo ${dataLunga(dataOra(giorno, fascia))} alle ${fascia}, in ${BOTTEGA.via}.`
              : `Parte con corriere assicurato entro 5 giorni lavorativi: ti scriviamo il numero di spedizione a ${dati.email}.`}
          </p>
          <div className="avanti">
            {consegna === "ritiro" && (
              <button
                className="corona-btn nero"
                onClick={() =>
                  scaricaIcs({
                    titolo: `Ritiro orologio · Tempo Perso (${ordine.codice})`,
                    inizio: dataOra(giorno, fascia),
                    minuti: 30,
                    luogo: `${BOTTEGA.via}, ${BOTTEGA.cap} ${BOTTEGA.citta}`,
                    note: `Ordine ${ordine.codice}. Porta un documento. Demo Apex Media: attività non reale.`,
                    uid: ordine.codice,
                  })
                }
              >
                <span className="tacche" /> Aggiungi al calendario (.ics)
              </button>
            )}
            <Link href="/" className="corona-btn vuoto"><span>Torna in bottega</span></Link>
          </div>
          <p className="mono demo-nota">Demo realizzata da Apex Media. Attività non reale: nessun ordine è stato inviato e non è stato addebitato nulla.</p>
        </div>
      )}
    </main>
  );
}
