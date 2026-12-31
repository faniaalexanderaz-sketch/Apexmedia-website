"use client";

import Image from "next/image";
import { LOCALE } from "@/lib/dati";
import { useBanco } from "./Stato";

/**
 * Blocco nero: la prenotazione comincia qui. Si tocca il numero di persone e il cassetto
 * si apre già sul giorno (gli altri passi restano quelli di sempre).
 */
export function Prenota() {
  const { apri } = useBanco();
  return (
    <section id="prenota" className="prenota" aria-labelledby="titolo-prenota">
      <div className="prenota-testo">
        <h2 id="titolo-prenota" className="prenota-titolo">
          Prenota un tavolo.
        </h2>
        <p className="prenota-domanda" id="quanti-siete">
          Quanti siete?
        </p>
        <div className="prenota-numeri" role="group" aria-labelledby="quanti-siete">
          {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
            <button key={n} type="button" className="prenota-numero" aria-label={`Prenota per ${n} ${n === 1 ? "persona" : "persone"}`} onClick={() => apri("tavolo", n)}>
              {n}
            </button>
          ))}
        </div>
        <ul className="prenota-fatti">
          <li>Cena da martedì a domenica, dalle 19:00 alle 22:30. Sabato e domenica anche a pranzo.</li>
          <li>Teniamo il tavolo 15 minuti. Se fate tardi basta una telefonata.</li>
          <li>
            Più di 10 persone: chiamate il{" "}
            <a href={LOCALE.telefonoHref} className="link">
              {LOCALE.telefono}
            </a>
            , uniamo i tavoli in fondo alla sala.
          </li>
        </ul>
      </div>

      <Image className="ing prenota-pomodoro-a" src="/img/ritagli/pomodoro-1.webp" alt="" width={721} height={1062} loading="lazy" quality={75} sizes="(max-width: 760px) 34vw, 17vw" data-sposta="-28" />
      <Image className="ing prenota-pomodoro-b" src="/img/ritagli/pomodoro-2.webp" alt="" width={722} height={1062} loading="lazy" quality={75} sizes="(max-width: 760px) 30vw, 15vw" data-sposta="22" />
      <Image className="ing prenota-latte" src="/img/ritagli/fiordilatte.webp" alt="" width={944} height={913} loading="lazy" quality={75} sizes="(max-width: 760px) 40vw, 20vw" data-sposta="-14" />
      <Image className="ing prenota-foglia" src="/img/ritagli/basilico-2.webp" alt="" width={618} height={826} loading="lazy" quality={75} sizes="(max-width: 760px) 26vw, 12vw" data-sposta="34" />
    </section>
  );
}
