"use client";

import { useEffect, useState } from "react";
import { FINANZIAMENTO, TRATTAMENTI, trattamento } from "@data/trattamenti";
import { euro, euroTondo, piano, rateggiabile, tanPer } from "@/lib/rate";
import { useStato } from "./Stato";
import { Calendario, InfoI, Piu } from "./Icone";

// Configuratore: trattamento → opzione → fascia di prezzo → rate. Tutto indicativo.

const RATEGGIABILI = TRATTAMENTI.filter((t) => t.opzioni.some((o) => o.a > 0));

export function Preventivo() {
  const [tid, setTid] = useState("implantologia");
  const [oid, setOid] = useState("uno");
  const [mesi, setMesi] = useState(12);
  const { apriCassetto } = useStato();

  useEffect(() => {
    const f = (e: Event) => {
      const d = (e as CustomEvent<{ trattamento: string; opzione?: string }>).detail;
      const t = trattamento(d.trattamento);
      setTid(t.id);
      setOid(d.opzione ?? (t.opzioni.find((o) => o.a >= FINANZIAMENTO.minimo) ?? t.opzioni[0]).id);
    };
    window.addEventListener("preventivo", f);
    return () => window.removeEventListener("preventivo", f);
  }, []);

  const t = trattamento(tid);
  const o = t.opzioni.find((x) => x.id === oid) ?? t.opzioni[0];
  const tan = tanPer(mesi);
  const pDa = piano(o.da, mesi);
  const pA = piano(o.a, mesi);
  const puoi = rateggiabile(o.da);
  const gratis = o.a === 0;

  return (
    <section className="sezione" id="prezzi" aria-labelledby="prev-titolo" style={{ background: "var(--color-porcellana-2)" }}>
      <div className="gabbia" id="preventivo">
        <div style={{ display: "grid", gap: "1.25rem", maxWidth: "44rem", marginBottom: "var(--sp-5)" }}>
          <p className="occhiello">Prezzi e rate</p>
          <h2 id="prev-titolo" className="t-xl" data-split style={{ color: "var(--color-bosco)" }}>
            Fatti un&apos;idea della spesa prima di venire.
          </h2>
          <p className="lead">Scegli il trattamento e vedi la fascia di prezzo e quanto verrebbe al mese. Sono cifre indicative: il preventivo vero si fa solo dopo la visita.</p>
        </div>

        <div className="prev">
          <div>
            <fieldset className="prev-passo">
              <legend>
                Trattamento <span>1 di 3</span>
              </legend>
              <div className="scelte">
                {RATEGGIABILI.map((x) => (
                  <label key={x.id} className="scelta">
                    <input
                      type="radio"
                      name="prev-tratt"
                      checked={x.id === tid}
                      onChange={() => {
                        setTid(x.id);
                        setOid((x.opzioni.find((q) => q.a >= FINANZIAMENTO.minimo) ?? x.opzioni[0]).id);
                      }}
                    />
                    <span>{x.nome}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <fieldset className="prev-passo">
              <legend>
                Situazione <span>2 di 3</span>
              </legend>
              <div className="opz">
                {t.opzioni.map((x) => (
                  <label key={x.id}>
                    <input type="radio" name="prev-opz" checked={x.id === o.id} onChange={() => setOid(x.id)} />
                    <span>
                      {x.nome}
                      <small>{x.nota}</small>
                    </span>
                    <span className="num" style={{ whiteSpace: "nowrap", fontSize: "0.9375rem" }}>
                      {x.a === 0 ? "gratuita" : `${euroTondo(x.da)} – ${euroTondo(x.a)}`}
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
            <fieldset className="prev-passo" disabled={!puoi}>
              <legend>
                Rate <span>3 di 3</span>
              </legend>
              <div className="mesi">
                {FINANZIAMENTO.durate.map((m) => (
                  <label key={m} className="scelta">
                    <input type="radio" name="prev-mesi" checked={m === mesi} onChange={() => setMesi(m)} />
                    <span className="num">
                      {m} mesi
                      <small>{m <= FINANZIAMENTO.tanZeroFinoA ? "TAN 0%" : `TAN ${String(FINANZIAMENTO.tanEsempio).replace(".", ",")}%*`}</small>
                    </span>
                  </label>
                ))}
              </div>
              {!puoi && <p className="piccolo" style={{ marginTop: "0.75rem" }}>Le rate partono da {FINANZIAMENTO.minimo} €.</p>}
            </fieldset>
          </div>

          <div className="prev-esito" aria-live="polite">
            <div>
              <p className="occhiello" style={{ color: "var(--color-salvia)" }}>
                {t.nome} · {o.nome}
              </p>
              <p className="cifra num" style={{ marginTop: "0.5rem" }}>
                {gratis ? "Gratuita" : `${euroTondo(o.da)} – ${euroTondo(o.a)}`}
              </p>
              <p className="piccolo" style={{ marginTop: "0.35rem" }}>
                Fascia indicativa{t.unita ? `, ${t.unita}` : ""}.
              </p>
            </div>
            <hr />
            {puoi ? (
              <div>
                <p className="piccolo">In {mesi} rate mensili</p>
                <p className="cifra num" style={{ marginTop: "0.35rem" }}>
                  {euro(pDa.rata)} – {euro(pA.rata)}
                  <span style={{ fontSize: "1rem", fontWeight: 500, letterSpacing: 0 }}> al mese</span>
                </p>
                <p className="piccolo num" style={{ marginTop: "0.5rem" }}>
                  {tan === 0
                    ? "TAN 0%, nessun interesse."
                    : `*Esempio con TAN ${String(tan).replace(".", ",")}%: interessi tra ${euro(pDa.interessi)} e ${euro(pA.interessi)}, totale tra ${euro(pDa.totale)} e ${euro(pA.totale)}.`}
                </p>
              </div>
            ) : (
              <p className="piccolo">{gratis ? "Nessuna spesa per la visita." : `Sotto i ${FINANZIAMENTO.minimo} € si paga alla fine della seduta, anche con bancomat o carta.`}</p>
            )}
            <div className="avviso">
              <InfoI size={20} />
              <span>
                <b>Il preventivo vero si fa solo dopo la visita.</b> Ti diamo un piano scritto con ogni voce e il prezzo finale, prima di iniziare. {tan > 0 && FINANZIAMENTO.nota}
              </span>
            </div>
            <button
              className="btn btn--chiaro btn--grande"
              onClick={() => apriCassetto({ motivo: t.motivo, nota: `Preventivo indicativo visto sul sito: ${t.nome}, ${o.nome}.` })}
            >
              <Calendario size={20} /> Prenota la visita per il preventivo definitivo
            </button>
          </div>
        </div>

        <details className="faq" style={{ marginTop: "var(--sp-5)", maxWidth: "none" }}>
          <summary>
            Listino indicativo completo
            <Piu size={22} />
          </summary>
          <table className="orari num" style={{ marginBottom: "1.5rem" }}>
            <caption className="sr">Prezzi indicativi di tutti i trattamenti</caption>
            <tbody>
              {TRATTAMENTI.flatMap((x) =>
                x.opzioni.map((q) => (
                  <tr key={x.id + q.id}>
                    <th scope="row">
                      {x.nome} · {q.nome}
                    </th>
                    <td>{q.a === 0 ? "gratuita" : `${euroTondo(q.da)} – ${euroTondo(q.a)}`}</td>
                  </tr>
                )),
              )}
              <tr>
                <th scope="row">Prima visita con piano di cura scritto</th>
                <td>60 € (scalati se inizi le cure)</td>
              </tr>
            </tbody>
          </table>
        </details>
      </div>
    </section>
  );
}
