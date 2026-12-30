import Image from "next/image";
import { STUDIO } from "@data/studio";
import { BottonePrenota, PostiLiberi } from "./Prossimo";
import dentista from "../../public/ritagli/dentista.webp";

// Apertura: cosa vende il sito (il dentista, col prezzo scritto) e cosa toccare (un orario libero).
export function Hero() {
  return (
    <section className="apertura" aria-labelledby="apertura-titolo">
      <div className="apertura-cielo">
        <div className="gabbia apertura-griglia">
          <h1 id="apertura-titolo" className="t-xxl">
            Il dentista che ti scrive il prezzo prima di cominciare.
          </h1>
          <p className="apertura-testo">
            Studio dentistico in {STUDIO.via}, {STUDIO.citta}. La prima visita costa 60 €: 45 minuti, radiografie se servono, piano di cura e preventivo scritto.
          </p>
          <figure className="apertura-figura">
            <Image
              src={dentista}
              alt="Una dentista in camice bianco, sorridente"
              sizes="(max-width: 899px) 52vw, 520px"
              quality={70}
              fetchPriority="high"
              loading="eager"
            />
            <figcaption>Foto dimostrativa</figcaption>
          </figure>
          <div className="apertura-prenota">
            <PostiLiberi />
            <div id="azione-apertura">
              <BottonePrenota className="btn btn--grande apertura-bottone" testo="Prenota la prima visita · 60 €" />
            </div>
            <p className="apertura-nota">
              I 60 € vengono scalati se inizi le cure. Preferisci chiamare?{" "}
              <a href={`tel:${STUDIO.telefonoLink}`}>{STUDIO.telefono}</a>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
