import Image from "next/image";
import { SERVIZI } from "@/lib/dati";
import { ICONE_SERVIZI, IconaFreccia } from "../Icone";
import { BottonePrenota } from "../prenota/BottonePrenota";

export function Servizi() {
  return (
    <section id="servizi" className="servizi" aria-labelledby="titolo-servizi">
      <div className="servizi-testa">
        <h2 id="titolo-servizi" className="titolo-sezione" data-righe>
          Sei servizi, con il prezzo scritto prima.
        </h2>
        <div className="servizi-intro">
          <p>
            Niente pacchetti e niente sorprese alla cassa. Scegli cosa ti serve, prenoti l’orario e paghi dopo, al
            banco.
          </p>
          <div className="servizi-foto">
            <Image
              src="/img/pressione.webp"
              alt="Una mano tiene il manometro mentre il bracciale misura la pressione sul braccio"
              fill
              sizes="(max-width: 860px) 60vw, 22vw"
              className="foto"
              data-parallax="0.06"
            />
          </div>
        </div>
      </div>

      <ol className="listino">
        {SERVIZI.map((s) => {
          const Icona = ICONE_SERVIZI[s.id];
          return (
            <li key={s.id} className="voce">
              <Icona size={40} className="voce-icona" />
              <div className="voce-nome">
                <h3>{s.nome}</h3>
                <p>{s.breve}</p>
                <p className="voce-dettaglio">{s.dettaglio}</p>
              </div>
              <dl className="voce-meta">
                <div>
                  <dt>Durata</dt>
                  <dd>{s.durata} min</dd>
                </div>
                {s.nota && (
                  <div>
                    <dt>Quando</dt>
                    <dd>{s.nota}</dd>
                  </div>
                )}
              </dl>
              <p className="voce-prezzo">
                <span className="sr-only">Prezzo: </span>
                {s.prezzoTesto}
              </p>
              <BottonePrenota servizio={s.id} className="btn btn-linea voce-btn" etichetta={`Prenota: ${s.nome}`}>
                Prenota <IconaFreccia size={20} />
              </BottonePrenota>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
