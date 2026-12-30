"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { FINANZIAMENTO, TRATTAMENTI, trattamento } from "@data/trattamenti";
import { euro, euroTondo, piano, rateggiabile, tanPer } from "@/lib/rate";
import { useStato } from "./Stato";
import { Calendario, Piu } from "./Icone";
import strumenti from "../../public/ritagli/strumenti.webp";

// Calcolatore: trattamento → situazione → fascia di prezzo → rate. Tutto indicativo.

const RATEGGIABILI = TRATTAMENTI.filter((t) => t.opzioni.some((o) => o.a > 0));
const tanTesto = (t: number) => String(t).replace(".", ",");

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
    <section className="sezione prezzi" id="prezzi" aria-labelledby="prev-titolo">
      <div className="gabbia" id="preventivo">
        <div className="prezzi-testa">
          <h2 id="prev-titolo" className="t-xl">
            Quanto costa, e quanto viene al mese
          </h2>
          <p className="lead">Scegli il trattamento: vedi la fascia di prezzo e la rata. Sono cifre indicative, il preventivo definitivo si scrive dopo la visita.</p>
        </div>

        <div className="prev">
          <div className="prev-scelte">
            <fieldset className="prev-passo">
              <legend>Trattamento</legend>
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
              <legend>Situazione</legend>
              <div className="opz">
                {t.opzioni.map((x) => (
                  <label key={x.id}>
                    <input type="radio" name="prev-opz" checked={x.id === o.id} onChange={() => setOid(x.id)} />
                    <span>
                      {x.nome}
                      <small>{x.nota}</small>
                    </span>
                    <span className="opz-prezzo">{x.a === 0 ? "gratuita" : `${euroTondo(x.da)} – ${euroTondo(x.a)}`}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <fieldset className="prev-passo" disabled={!puoi}>
              <legend>Rate</legend>
              <div className="mesi">
                {FINANZIAMENTO.durate.map((m) => (
                  <label key={m} className="scelta scelta--mese">
                    <input type="radio" name="prev-mesi" checked={m === mesi} onChange={() => setMesi(m)} />
                    <span>
                      {m} mesi
                      <small>{m <= FINANZIAMENTO.tanZeroFinoA ? "TAN 0%" : `TAN ${tanTesto(FINANZIAMENTO.tanEsempio)}%*`}</small>
                    </span>
                  </label>
                ))}
              </div>
              {!puoi && <p className="piccolo prev-minimo">Le rate partono da {FINANZIAMENTO.minimo} €.</p>}
            </fieldset>
          </div>

          <div className="prev-esito" aria-live="polite">
            <Image className="prev-strumenti" src={strumenti} alt="" sizes="(max-width: 899px) 46vw, 300px" quality={70} data-deriva="-5" />
            <p className="prev-cosa" data-prev="cosa">
              {t.nome}, {o.nome.toLowerCase()}
            </p>
            <p className="cifra" data-prev="fascia">
              {gratis ? "Gratuita" : `${euroTondo(o.da)} – ${euroTondo(o.a)}`}
            </p>
            <p className="piccolo">Fascia indicativa{t.unita ? `, ${t.unita}` : ""}.</p>
            <hr />
            {puoi ? (
              <>
                <p className="prev-cosa">In {mesi} rate mensili</p>
                <p className="cifra" data-prev="rata">
                  {euro(pDa.rata)} – {euro(pA.rata)}
                  <span className="cifra-unita"> al mese</span>
                </p>
                <p className="piccolo" data-prev="tan">
                  {tan === 0
                    ? "TAN 0%, nessun interesse."
                    : `*Esempio con TAN ${tanTesto(tan)}%: interessi tra ${euro(pDa.interessi)} e ${euro(pA.interessi)}, totale tra ${euro(pDa.totale)} e ${euro(pA.totale)}.`}
                </p>
              </>
            ) : (
              <p className="piccolo" data-prev="rata">
                {gratis ? "Nessuna spesa per la visita." : `Sotto i ${FINANZIAMENTO.minimo} € si paga alla fine della seduta, anche con bancomat o carta.`}
              </p>
            )}
            <p className="avviso">
              Il preventivo definitivo si fa solo dopo la visita: un piano scritto con ogni voce e il prezzo finale, prima di iniziare. {tan > 0 && FINANZIAMENTO.nota}
            </p>
            <button className="btn btn--contorno" onClick={() => apriCassetto({ motivo: t.motivo, nota: `Preventivo indicativo visto sul sito: ${t.nome}, ${o.nome}.` })}>
              <Calendario size={20} /> Prenota la visita per il preventivo
            </button>
          </div>
        </div>

        <details className="listino">
          <summary>
            Listino indicativo completo
            <Piu size={22} />
          </summary>
          <table className="orari">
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
