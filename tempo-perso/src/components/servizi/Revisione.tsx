"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { gsap } from "gsap";
import { TIPI, PROBLEMI, FASI } from "@data/revisione";
import { BOTTEGA } from "@data/bottega";
import { euro } from "@/lib/carrello";
import { codice, scaricaIcs } from "@/lib/ics";
import { registra } from "@/lib/moto";
import { Calendario, dataOra, dataLunga } from "./Calendario";
import "../negozio/cassa.css";
import "./servizi.css";

type Tipo = (typeof TIPI)[number]["id"];

export function Revisione() {
  const [passo, setPasso] = useState(0);
  const [tipo, setTipo] = useState<Tipo | "">("");
  const [problemi, setProblemi] = useState<string[]>([]);
  const [nota, setNota] = useState("");
  const [modo, setModo] = useState<"bottega" | "kit">("bottega");
  const [giorno, setGiorno] = useState("");
  const [fascia, setFascia] = useState("");
  const [dati, setDati] = useState({ nome: "", email: "", telefono: "", indirizzo: "" });
  const [errore, setErrore] = useState("");
  const [pratica, setPratica] = useState("");

  useEffect(() => {
    registra();
    gsap.fromTo(".r-testa .maschera > span", { yPercent: 105 }, { yPercent: 0, duration: 1.1, ease: "tp.molla", stagger: 0.08, delay: 0.15 });
  }, []);

  const t = TIPI.find((x) => x.id === tipo);
  const extra = PROBLEMI.filter((p) => problemi.includes(p.id)).reduce((s, p) => s + p.extra, 0);
  const da = t ? t.da + extra : 0;
  const settimane = tipo === "cronografo" ? "5–6" : tipo === "quarzo" ? "1–2" : "3–5";

  const avanti = () => {
    setErrore("");
    if (passo === 0 && !tipo) return setErrore("Scegli il tipo di orologio: se non lo sai, guarda se ha i pulsanti o se si carica girando la corona.");
    if (passo === 1 && problemi.length === 0) return setErrore("Scegli almeno una voce.");
    if (passo === 2 && modo === "bottega" && (!giorno || !fascia)) return setErrore("Scegli giorno e ora della consegna in bottega.");
    if (passo === 3) {
      if (dati.nome.trim().length < 3 || !/^\S+@\S+\.\S+$/.test(dati.email) || dati.telefono.replace(/\D/g, "").length < 8)
        return setErrore("Servono nome, email valida e telefono: ti chiamiamo con il preventivo.");
      if (modo === "kit" && dati.indirizzo.trim().length < 8) return setErrore("Scrivi l'indirizzo dove mandarti il kit.");
      const c = codice("TP-R");
      setPratica(c);
      try {
        localStorage.setItem("tempo-perso:pratica", JSON.stringify({ codice: c, tipo: t?.nome, problemi, modo, giorno, fascia, da, creata: new Date().toISOString() }));
      } catch {}
    }
    setPasso((p) => p + 1);
    window.scrollTo({ top: 0 });
  };

  return (
    <main className="cassa avorio-page revisione">
      <header className="k-testa r-testa">
        <p className="mono">Revisione · bariletto, molla, olio, regolazione</p>
        <h1 className="t-xl">
          <span className="maschera"><span>Riportiamolo</span></span>{" "}
          <span className="maschera"><span>in marcia.</span></span>
        </h1>
        <p className="corpo">
          Revisione completa da 180 €, cronografi da 280 €. Preventivo scritto prima di aprire la cassa: senza il tuo sì non tocchiamo niente.
          Tempi da 3 a 6 settimane, e lo segui fase per fase.
        </p>
      </header>

      <div className="r-griglia">
        <div>
          <ol className="passi mono" aria-label="Passi">
            {["Orologio", "Problema", "Consegna", "Dati", "Fatto"].map((p, i) => (
              <li key={p} className={i === passo ? "on" : i < passo ? "fatto" : ""} aria-current={i === passo ? "step" : undefined}>{String(i + 1).padStart(2, "0")} · {p}</li>
            ))}
          </ol>

          {passo === 0 && (
            <div className="modulo">
              <h2 className="t-m">Che orologio è?</h2>
              <div className="scelta">
                {TIPI.map((x) => (
                  <label key={x.id}>
                    <input type="radio" name="tipo" checked={tipo === x.id} onChange={() => setTipo(x.id)} />
                    <span><span className="t-m">{x.nome}</span><br /><span className="corpo-s">{x.nota}</span></span>
                    <span className="mono">da {euro(x.da)}</span>
                  </label>
                ))}
              </div>
            </div>
          )}

          {passo === 1 && (
            <div className="modulo">
              <h2 className="t-m">Cosa fa?</h2>
              <div className="scelta">
                {PROBLEMI.map((x) => (
                  <label key={x.id}>
                    <input type="checkbox" checked={problemi.includes(x.id)} onChange={(e) => setProblemi(e.target.checked ? [...problemi, x.id] : problemi.filter((p) => p !== x.id))} />
                    <span><span className="t-m">{x.nome}</span><br /><span className="corpo-s">{x.nota}</span></span>
                    <span className="mono">{x.extra ? `+ ${euro(x.extra)}` : ""}</span>
                  </label>
                ))}
              </div>
              <label className="campo">
                <span>Vuoi raccontarci altro? Marca, anni, cosa è successo</span>
                <textarea value={nota} onChange={(e) => setNota(e.target.value)} maxLength={400} placeholder="Era di mio padre, fermo in un cassetto da dieci anni." />
              </label>
            </div>
          )}

          {passo === 2 && (
            <div className="modulo">
              <h2 className="t-m">Come ce lo porti?</h2>
              <div className="scelta">
                <label>
                  <input type="radio" name="modo" checked={modo === "bottega"} onChange={() => setModo("bottega")} />
                  <span><span className="t-m">In bottega</span><br /><span className="corpo-s">Lo guardiamo insieme al banco, dieci minuti. Ti lasciamo la ricevuta con le foto dell&apos;orologio.</span></span>
                  <span className="mono">gratis</span>
                </label>
                <label>
                  <input type="radio" name="modo" checked={modo === "kit"} onChange={() => setModo("kit")} />
                  <span><span className="t-m">Spedizione con il nostro kit</span><br /><span className="corpo-s">Ti mandiamo scatola rigida, sacchetto in cotone ed etichetta prepagata e assicurata fino a 5.000 €.</span></span>
                  <span className="mono">gratis</span>
                </label>
              </div>
              {modo === "bottega" ? (
                <div className="campo">
                  <span>Quando passi?</span>
                  <Calendario giorno={giorno} fascia={fascia} onGiorno={(g) => { setGiorno(g); setFascia(""); }} onFascia={setFascia} />
                </div>
              ) : (
                <figure className="r-kit">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/img/foto/kit-m.webp" alt="Il kit di spedizione: scatola rigida con l'alloggio per l'orologio, sacchetto in cotone, nastro e biglietto" loading="lazy" />
                  <figcaption className="mono">Il kit arriva in 2–3 giorni. Dentro trovi le istruzioni passo passo.</figcaption>
                </figure>
              )}
            </div>
          )}

          {passo === 3 && (
            <div className="modulo">
              <h2 className="t-m">A chi mandiamo il preventivo?</h2>
              <div className="campi">
                {(
                  [
                    ["nome", "Nome e cognome", "text", "name"],
                    ["email", "Email", "email", "email"],
                    ["telefono", "Telefono", "tel", "tel"],
                  ] as const
                ).map(([k, e, ty, a]) => (
                  <label key={k} className={`campo ${k === "nome" ? "largo" : ""}`}>
                    <span>{e}</span>
                    <input type={ty} autoComplete={a} value={dati[k]} onChange={(ev) => setDati({ ...dati, [k]: ev.target.value })} />
                  </label>
                ))}
                {modo === "kit" && (
                  <label className="campo largo">
                    <span>Indirizzo dove mandare il kit</span>
                    <input autoComplete="street-address" value={dati.indirizzo} onChange={(ev) => setDati({ ...dati, indirizzo: ev.target.value })} />
                  </label>
                )}
              </div>
              <p className="mono demo-nota">Demo: nessun dato viene inviato. La prenotazione resta solo in questo browser.</p>
            </div>
          )}

          {passo < 4 && (
            <div className="avanti" style={{ marginTop: 30 }}>
              <button className="corona-btn nero" onClick={avanti}><span className="tacche" /> {passo === 3 ? "Prenota la revisione" : "Continua"}</button>
              {passo > 0 && <button className="mono filo indietro" onClick={() => setPasso(passo - 1)}>Indietro</button>}
              {errore && <p className="errore" role="alert">{errore}</p>}
            </div>
          )}

          {passo === 4 && (
            <div className="conferma">
              <p className="mono">Numero di pratica</p>
              <p className="codice">{pratica}</p>
              <p className="corpo">
                {modo === "bottega"
                  ? `Ti aspettiamo ${dataLunga(dataOra(giorno, fascia))} alle ${fascia} in ${BOTTEGA.via}. Porta l'orologio e, se li hai, scatola e garanzia.`
                  : `Il kit parte domani: arriva in 2–3 giorni all'indirizzo che ci hai dato. Rispediscilo con l'etichetta prepagata.`}{" "}
                Entro 3 giorni lavorativi dall&apos;arrivo ricevi il preventivo scritto. Con questo numero segui la riparazione fase per fase.
              </p>
              <div className="avanti">
                {modo === "bottega" && (
                  <button
                    className="corona-btn nero"
                    onClick={() =>
                      scaricaIcs({
                        titolo: `Consegna orologio per revisione · Tempo Perso (${pratica})`,
                        inizio: dataOra(giorno, fascia),
                        minuti: 20,
                        luogo: `${BOTTEGA.via}, ${BOTTEGA.cap} ${BOTTEGA.citta}`,
                        note: `Pratica ${pratica}. ${t?.nome}. Demo Apex Media: attività non reale.`,
                        uid: pratica,
                      })
                    }
                  >
                    <span className="tacche" /> Aggiungi al calendario (.ics)
                  </button>
                )}
                <Link href={`/revisione/stato?codice=${pratica}`} className="corona-btn vuoto"><span>Segui la riparazione</span></Link>
              </div>
            </div>
          )}
        </div>

        <aside className="r-preventivo" aria-live="polite">
          <p className="mono acciaio">Preventivo indicativo</p>
          <p className="r-cifra cifre">{t ? `da ${euro(da)}` : "—"}</p>
          <dl className="mono-m">
            <div><dt className="acciaio">Orologio</dt><dd>{t?.nome ?? "da scegliere"}</dd></div>
            <div><dt className="acciaio">Tempi</dt><dd>{t ? `${settimane} settimane` : "3–6 settimane"}</dd></div>
            <div><dt className="acciaio">Consegna</dt><dd>{modo === "bottega" ? "in bottega" : "kit di spedizione"}</dd></div>
            <div><dt className="acciaio">Garanzia</dt><dd>2 anni sulla revisione</dd></div>
          </dl>
          <p className="corpo-s r-dentro">Dentro la revisione: smontaggio completo, lavaggio, molla del bariletto nuova, olio in undici punti, regolazione in sei posizioni, prova di tenuta, collaudo di 7 giorni.</p>
          <ol className="r-fasi mono">
            {FASI.map((f, i) => (
              <li key={f.id}><span className="ottone">{String(i + 1).padStart(2, "0")}</span> {f.nome}</li>
            ))}
          </ol>
        </aside>
      </div>

      <section className="r-foto">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/img/foto/mani-m.webp" alt="Le mani di Marta, con i guanti di cotone, aprono la cassa di un orologio sul banco" loading="lazy" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/img/foto/banco-m.webp" alt="Il banco della bottega: lente, pinzette, cacciaviti e un movimento aperto sotto la lampada" loading="lazy" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/img/foto/bilanciere-macro-m.webp" alt="Il bilanciere con la spirale azzurrata, visto alla lente" loading="lazy" />
      </section>
    </main>
  );
}
