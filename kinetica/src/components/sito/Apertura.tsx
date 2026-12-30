import Image from "next/image";
import { PREZZI, STUDIO } from "@/data/catalogo";
import { OggiInSala } from "./OggiInSala";

export function Apertura() {
  const mensile = PREZZI[0];
  return (
    <section className="apertura" aria-labelledby="titolo-pagina">
      <div className="apertura-campo">
        <h1 id="titolo-pagina" className="urlo">
          Allenati
          <br />
          in dodici
        </h1>
        <div className="apertura-testo">
          <p>
            Palestra di functional training in {STUDIO.via.toLowerCase().replace("dante", "Dante")}, ad {STUDIO.citta}. Un trainer e al massimo 12 persone a lezione.
          </p>
          <p className="apertura-prezzo">
            <strong>{mensile.prezzo} €</strong> al mese, corsi illimitati
          </p>
          <a href="#prova" className="tasto tasto-grande" id="azione-apertura">
            Prenota la prova
          </a>
          <p className="apertura-nota">La prima lezione è gratis, senza iscriverti.</p>
        </div>
        <div className="atleta-salto">
          <Image src="/atleti/salto.webp" alt="Un'allieva in salto con le ginocchia al petto" width={581} height={1027} priority sizes="(min-width: 1024px) 460px, 56vw" quality={75} data-scia="-5" />
        </div>
      </div>
      <OggiInSala />
    </section>
  );
}
