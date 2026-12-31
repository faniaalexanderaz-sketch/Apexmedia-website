import Image from "next/image";
import { STUDIO } from "@data/studio";
import { BottonePrenota, PostiLiberi } from "./Prossimo";
import dentista from "../../public/ritagli/dentista.webp";

// Apertura: il nome dello studio, una riga su cosa fa e dove, e cosa toccare (un orario libero).
export function Hero() {
  return (
    <section className="apertura" aria-labelledby="apertura-titolo">
      <div className="apertura-cielo">
        <div className="gabbia apertura-griglia">
          <h1 id="apertura-titolo" className="t-xxl">
            <span>Studio Dentistico</span> <span>Maffei</span>
          </h1>
          <p className="apertura-testo">
            Dentisti in {STUDIO.via} ad {STUDIO.citta}. La prima visita costa 60 € e dura 45 minuti: esci con il piano di cura e il preventivo scritto.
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
