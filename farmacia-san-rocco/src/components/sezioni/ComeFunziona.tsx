import Image from "next/image";
import { FARMACIA } from "@/lib/dati";
import { BottonePrenota } from "../prenota/BottonePrenota";

const PASSI = [
  {
    titolo: "Scegli servizio e orario",
    testo: "Vedi subito i posti liberi dei prossimi 14 giorni. Ti chiediamo solo nome e telefono.",
    a_parte: "1 minuto",
  },
  {
    titolo: "Ti scriviamo il giorno prima",
    testo: "Un SMS alle 18 con l’orario e cosa portare. Se non puoi più venire, rispondi o chiamaci.",
    a_parte: "Nessuna app",
  },
  {
    titolo: "Passa al banco 5 minuti prima",
    testo: "Dici il tuo nome, ti accompagniamo in saletta. Paghi alla fine, anche con il bancomat.",
    a_parte: "Saletta riservata",
  },
];

export function ComeFunziona() {
  return (
    <section className="passi" aria-labelledby="titolo-passi">
      <div className="passi-testa">
        <h2 id="titolo-passi" className="titolo-sezione" data-righe>
          Prenoti da casa, al banco non fai la fila.
        </h2>
        <p>
          Preferisci il telefono? Chiama lo <strong>{FARMACIA.telefono}</strong> negli orari di apertura: prenotiamo noi
          per te.
        </p>
      </div>
      <div className="passi-corpo">
        <ol className="passi-lista">
          {PASSI.map((p, i) => (
            <li key={p.titolo} className="passo" data-entra>
              <span className="passo-numero" aria-hidden>
                {i + 1}
              </span>
              <div>
                <h3>{p.titolo}</h3>
                <p>{p.testo}</p>
                <span className="passo-etichetta">{p.a_parte}</span>
              </div>
            </li>
          ))}
        </ol>
        <div className="passi-foto">
          <Image
            src="/img/scaffale.webp"
            alt="Flaconi bianchi in fila su uno scaffale di legno, con il cartellino del prezzo scritto a mano"
            fill
            sizes="(max-width: 860px) 92vw, 30vw"
            className="foto"
            data-parallax="0.05"
          />
        </div>
      </div>
      <div className="passi-chiusa">
        <BottonePrenota className="btn btn-inchiostro">Prenota un servizio</BottonePrenota>
        <span>Ci vuole un minuto. Paghi in farmacia.</span>
      </div>
    </section>
  );
}
