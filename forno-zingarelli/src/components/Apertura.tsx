import Image from "next/image";
import { LOCALE, MENU, euro } from "@/lib/dati";
import { ApriBanco } from "./Bottoni";

const margherita = MENU.find((v) => v.id === "margherita")!;

/**
 * Apertura: la margherita vera, più larga dello schermo, esce a destra e scende nel blocco rosso del menu.
 * Attorno e sopra il titolo gli ingredienti ritagliati. Un solo tasto.
 */
export function Apertura() {
  return (
    <section id="inizio" className="apertura" aria-labelledby="titolo-apertura">
      <div className="apertura-testo">
        <h1 id="titolo-apertura" className="apertura-titolo">
          Pizza <span className="a-capo">napoletana</span> <span className="a-capo">a legna.</span>
        </h1>
        <ul className="apertura-fatti">
          <li>48 ore di impasto</li>
          <li>90 secondi di forno</li>
          <li>
            {LOCALE.via}, Alessandria
          </li>
        </ul>
        <div className="apertura-azioni">
          <ApriBanco scheda="tavolo" id="azione-apertura" className="btn btn-rosso btn-grande">
            Prenota un tavolo
          </ApriBanco>
          <ApriBanco scheda="asporto" className="link">
            Ordina da asporto
          </ApriBanco>
        </div>
      </div>

      <div className="apertura-pizza">
        <Image
          src="/img/ritagli/margherita.webp"
          alt="Margherita vista dall'alto: cornicione gonfio macchiato dal forno, pomodoro, fiordilatte e foglie di basilico"
          width={1652}
          height={1648}
          priority
          quality={75}
          sizes="(max-width: 760px) 132vw, 68vw"
          data-gira="46"
        />
      </div>
      <p className="apertura-prezzo">
        Margherita <strong>{euro(margherita.prezzo)}</strong>
      </p>

      <Image className="ing ing-foglia-a" src="/img/ritagli/basilico-1.webp" alt="" width={700} height={826} sizes="(max-width: 760px) 30vw, 15vw" quality={75} data-sposta="-34" />
      <Image className="ing ing-foglia-b" src="/img/ritagli/basilico-3.webp" alt="" width={547} height={531} sizes="(max-width: 760px) 20vw, 9vw" quality={75} data-sposta="26" />
      <Image className="ing ing-pomodoro" src="/img/ritagli/pomodoro-1.webp" alt="" width={721} height={1062} sizes="(max-width: 760px) 26vw, 13vw" quality={75} data-sposta="-20" />
      <Image className="ing ing-latte" src="/img/ritagli/fiordilatte.webp" alt="" width={944} height={913} sizes="(max-width: 760px) 24vw, 12vw" quality={75} data-sposta="40" />
    </section>
  );
}
