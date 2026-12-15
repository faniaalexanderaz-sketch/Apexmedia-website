"use client";

import Image from "next/image";
import { BARBIERI } from "@data/barbieri";
import { useDisponibilita, useStato } from "./Stato";
import { hhmm } from "@/lib/tempo";
import type { IdBarbiere } from "@/lib/agenda";

function Prossimo({ id }: { id: IdBarbiere }) {
  const { posto } = useDisponibilita(id);
  if (!posto) return <span>agenda in caricamento</span>;
  return (
    <span>
      primo posto {posto.quando} {hhmm(posto.inizio)}
    </span>
  );
}

export function Posto() {
  const { prenota } = useStato();
  return (
    <section id="posto" className="sezione" aria-labelledby="posto-titolo">
      <div className="griglia">
        <header className="sezione-testa">
          <p className="meta">02 — Il posto</p>
          <h2 id="posto-titolo" className="titolo-sezione" data-righe>
            <span className="riga">
              <span>Due poltrone,</span>
            </span>
            <span className="riga">
              <span>
                <em>una finestra su Corso Roma.</em>
              </span>
            </span>
          </h2>
        </header>

        <figure className="posto-a" data-apri>
          <div className="cornice">
            <Image src="/img/poltrona.webp" alt="La poltrona nera sul pavimento a scacchi" fill sizes="(max-width: 899px) 92vw, 40vw" quality={60} />
          </div>
          <figcaption className="meta">Fig. 2 — La poltrona di Matteo</figcaption>
        </figure>

        <div className="posto-testo" data-sale>
          <p className="testo-grande">
            Sei metri per quattro, pareti chiare, niente musica alta. L&apos;abbiamo tenuto vuoto di proposito: si
            viene per il taglio, e si esce in orario.
          </p>
        </div>

        <figure className="posto-b" data-apri>
          <div className="cornice">
            <Image src="/img/banco.webp" alt="Il banco di lavoro con pettini e spazzole davanti alla vetrina" fill sizes="(max-width: 899px) 60vw, 26vw" quality={60} />
          </div>
          <figcaption className="meta">Fig. 3 — Il banco</figcaption>
        </figure>

        <figure className="posto-c" data-apri>
          <div className="cornice">
            <Image src="/img/panno.webp" alt="Rasatura: panno caldo sul viso del cliente" fill sizes="(max-width: 899px) 60vw, 22vw" quality={60} />
          </div>
          <figcaption className="meta">Fig. 4 — Panno caldo, prima della lama</figcaption>
        </figure>

        <div className="chi" aria-labelledby="chi-titolo">
          <h3 id="chi-titolo" className="meta">Chi ti taglia</h3>
          <ul className="chi-lista">
            {BARBIERI.map((b) => (
              <li key={b.id} className="chi-riga" data-sale>
                <div className="chi-foto">
                  <Image src={b.foto} alt={b.alt} fill sizes="(max-width: 899px) 30vw, 12vw" quality={60} />
                </div>
                <div className="chi-nome">
                  <p className="chi-nome-testo">{b.nome}</p>
                  <p className="meta">
                    {b.mano} · dal {b.dal}
                  </p>
                </div>
                <p className="chi-testo">{b.testo}</p>
                <div className="chi-azione">
                  <p className="meta chi-prossimo">
                    <Prossimo id={b.id} />
                  </p>
                  <button type="button" className="link-azione" onClick={() => prenota({ barbiere: b.id })}>
                    Prenota con {b.nome} <span aria-hidden="true">→</span>
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
