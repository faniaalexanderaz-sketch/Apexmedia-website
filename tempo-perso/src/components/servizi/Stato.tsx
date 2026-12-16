"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { FASI, PRATICA_ESEMPIO } from "@data/revisione";
import "../negozio/cassa.css";
import "./servizi.css";

type Pratica = { codice: string; orologio: string; fase: number; note: { data: string; testo: string }[]; arrivo?: string };

const giorno = (s: string) => new Date(s).toLocaleDateString("it-IT", { day: "numeric", month: "short" });

export function Stato() {
  const q = useSearchParams();
  const [cerca, setCerca] = useState(q.get("codice") ?? "");
  const [pratica, setPratica] = useState<Pratica | null>(null);
  const [errore, setErrore] = useState("");

  const apri = (c: string) => {
    const cod = c.trim().toUpperCase();
    setErrore("");
    if (cod === PRATICA_ESEMPIO.codice) return setPratica(PRATICA_ESEMPIO);
    try {
      const mia = JSON.parse(localStorage.getItem("tempo-perso:pratica") || "null");
      if (mia && mia.codice === cod) {
        return setPratica({
          codice: mia.codice,
          orologio: mia.tipo,
          fase: 0,
          note: [{ data: mia.creata, testo: mia.modo === "kit" ? "Kit di spedizione in partenza. La pratica si apre quando l'orologio arriva." : "Prenotazione ricevuta. La pratica si apre alla consegna in bottega." }],
        });
      }
    } catch {}
    setPratica(null);
    setErrore("Non troviamo questa pratica. Prova con quella di esempio: TP-R-0418.");
  };

  useEffect(() => {
    const c = q.get("codice");
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (c) apri(c);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <main className="cassa avorio-page">
      <header className="k-testa">
        <p className="mono">Stato della riparazione</p>
        <h1 className="t-xl">A che punto è?</h1>
        <form
          className="stato-cerca"
          onSubmit={(e) => {
            e.preventDefault();
            apri(cerca);
          }}
        >
          <label className="campo">
            <span>Numero di pratica</span>
            <input value={cerca} onChange={(e) => setCerca(e.target.value)} placeholder="TP-R-0418" autoCapitalize="characters" />
          </label>
          <button className="corona-btn nero"><span className="tacche" /> Cerca</button>
          <button type="button" className="mono filo indietro" onClick={() => { setCerca(PRATICA_ESEMPIO.codice); apri(PRATICA_ESEMPIO.codice); }}>
            Vedi la pratica di esempio
          </button>
        </form>
        {errore && <p className="errore" role="alert">{errore}</p>}
      </header>

      {pratica && (
        <section aria-live="polite" style={{ display: "grid", gap: 40 }}>
          <div style={{ display: "grid", gap: 8 }}>
            <p className="mono">Pratica {pratica.codice}</p>
            <p className="t-m">{pratica.orologio}</p>
            <p className="mono" style={{ opacity: 0.65 }}>Fase {pratica.fase + 1} di {FASI.length} · {FASI[pratica.fase].nome}</p>
          </div>
          <ol className="stato-fasi">
            {FASI.map((f, i) => (
              <li key={f.id} className={i < pratica.fase ? "fatta" : i === pratica.fase ? "ora" : "dopo"} aria-current={i === pratica.fase ? "step" : undefined}>
                <span className="perno mono">{i < pratica.fase ? "✓" : String(i + 1).padStart(2, "0")}</span>
                <span>
                  <span className="t-m" style={{ display: "block" }}>{f.nome}</span>
                  <span className="corpo-s">{f.nota}</span>
                </span>
              </li>
            ))}
          </ol>
          <div style={{ display: "grid", gap: 14 }}>
            <h2 className="mono">Diario del banco</h2>
            <ol className="stato-diario mono-m">
              {pratica.note.map((n) => (
                <li key={n.data + n.testo}><span className="cifre">{giorno(n.data)}</span><span>{n.testo}</span></li>
              ))}
            </ol>
          </div>
          <p className="mono demo-nota">Demo: pratica dimostrativa, nessun orologio è davvero sul banco.</p>
        </section>
      )}
      {!pratica && (
        <p className="corpo" style={{ marginTop: 30 }}>
          Non hai ancora una pratica? <Link href="/revisione" className="filo">Prenota la revisione</Link>: ti diamo il numero subito.
        </p>
      )}
    </main>
  );
}
