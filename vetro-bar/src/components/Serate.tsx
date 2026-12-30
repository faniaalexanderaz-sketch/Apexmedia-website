"use client";

import Image from "next/image";
import { AMBIENTI } from "@data/foto";
import { GIORNI, MESI_LUNGHI } from "@data/locale";
import { TESTI } from "@data/testi";
import { useOra } from "@/lib/modo";
import { prossimeSerate, type Serata } from "@/lib/serate";
import { dataBreve, giornoDi, hhmm, minuti } from "@/lib/tempo";
import { useStato } from "./Stato";

const T = TESTI.serate;
const PISTA = AMBIENTI.find((a) => a.id === "pista")!;

export function postiRimasti(s: Serata, inLista: Record<string, number>) {
  return Math.max(0, s.capienza - s.presi - (inLista[s.chiave] ?? 0));
}

const dataLunga = (data: string) => {
  const [, m, g] = data.split("-").map(Number);
  return `${GIORNI[giornoDi(data)]} ${g} ${MESI_LUNGHI[m - 1]}`;
};

/** La prossima serata: grande, con tutto quello che serve per decidere. */
function Prossima({ s }: { s: Serata }) {
  const { apriLista, inLista } = useStato();
  const restano = postiRimasti(s, inLista);
  const pieno = restano === 0;
  return (
    <article className="prossima" aria-labelledby="prossima-nome">
      <div className="prossima-testo">
        <p className="prossima-quando">
          {s.stasera ? "Stasera" : dataLunga(s.data)} · {hhmm(minuti(s.inizio))} – {hhmm(minuti(s.fine))}
        </p>
        <h3 className="prossima-nome" id="prossima-nome">{s.nome}</h3>
        <p className="prossima-dj">{s.dj} · {s.genere}</p>
        <p className="prossima-frase">{s.frase}</p>
        <dl className="prossima-fatti">
          <div><dt>In lista</dt><dd>{s.prezzo} € con un drink</dd></div>
          <div><dt>Alla porta</dt><dd>{s.porta} € dopo le 23:30</dd></div>
          <div><dt>Lista</dt><dd aria-live="polite">{pieno ? "piena" : `${restano} posti liberi`}</dd></div>
        </dl>
        <button type="button" className="btn btn-azione btn-grande" onClick={() => apriLista(s.chiave)} disabled={pieno}>
          {pieno ? "Lista piena" : "Mettiti in lista"}
        </button>
      </div>
      <figure className="prossima-foto">
        <Image src={PISTA.foto.notte.src} alt={PISTA.foto.notte.alt} width={1400} height={1050} sizes="(max-width: 899px) 100vw, 44vw" quality={62} />
        <figcaption>{PISTA.didascalia.notte}</figcaption>
      </figure>
    </article>
  );
}

function Riga({ s }: { s: Serata }) {
  const { apriLista, inLista } = useStato();
  const pieno = postiRimasti(s, inLista) === 0;
  return (
    <li className="serata-riga">
      <span className="serata-data">{dataBreve(s.data)}</span>
      <span className="serata-nome">{s.nome}</span>
      <span className="serata-dj">{s.dj} · {s.genere}</span>
      <span className="serata-prezzo">{s.prezzo} €</span>
      <button type="button" className="link link-tasto serata-tasto" onClick={() => apriLista(s.chiave)} disabled={pieno} aria-label={`Mettiti in lista per ${s.nome}, ${dataBreve(s.data)}`}>
        {pieno ? "Lista piena" : "In lista"}
      </button>
    </li>
  );
}

export function Serate({ iniziali }: { iniziali: Serata[] }) {
  const o = useOra();
  const serate = o ? prossimeSerate(6, o) : iniziali;
  const [prima, ...altre] = serate;
  if (!prima) return null;

  return (
    <section className="serate n" id="serate" aria-labelledby="serate-titolo">
      <div className="serate-testa">
        <h2 id="serate-titolo" className="titolo-sezione">{T.titolo.notte}</h2>
        <p className="serate-intro">{T.testo.notte}</p>
      </div>
      <Prossima s={prima} />
      <ol className="serate-elenco" aria-label="Le serate dopo">
        {altre.map((s) => (
          <Riga key={s.chiave} s={s} />
        ))}
      </ol>
    </section>
  );
}
