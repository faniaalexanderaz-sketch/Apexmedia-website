import type { CSSProperties } from "react";
import { CLIENTI, type Cliente } from "@/data/clienti";

function Marchio({ c, nascosto }: { c: Cliente; nascosto: boolean }) {
  if (!c.logo) {
    return (
      <span className="loghi-marchio whitespace-nowrap font-sans text-[26px] font-extrabold leading-none tracking-[0.32em] text-ink sm:text-[30px]">
        {c.nome}
      </span>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element -- SVG a un colore, servito così com'è
    <img
      src={c.logo.file}
      width={c.logo.w}
      height={c.logo.h}
      alt={nascosto ? "" : c.nome}
      loading="eager"
      decoding="async"
      draggable={false}
      className="loghi-marchio"
      style={{ "--alto": `${c.logo.alto}px` } as CSSProperties}
    />
  );
}

/**
 * Fascia sotto l'hero con i loghi veri dei clienti, tutti nello stesso grigio, che scorrono piano.
 * Solo CSS (classi .loghi-* in globals.css): si ferma al passaggio del mouse
 * e, con il movimento ridotto, diventa una griglia ferma.
 */
export function LoghiClienti() {
  return (
    <section
      id="clienti"
      aria-label="Attività che seguiamo"
      className="border-y border-ink/10 bg-surface py-7 lg:py-9"
      data-section="clienti"
    >
      <p className="label-mono px-5 text-center text-ink/60">
        Attività che seguiamo
      </p>
      <div className="loghi-finestra mt-5 overflow-hidden">
        <div className="loghi-nastro flex w-max items-center">
          {[0, 1].map((giro) => (
            <ul
              key={giro}
              role="list"
              aria-hidden={giro === 1 ? true : undefined}
              className="flex shrink-0 items-center"
            >
              {CLIENTI.map((c) => (
                <li
                  key={c.nome}
                  className="flex h-16 items-center px-7 sm:px-11"
                  title={giro === 0 ? c.nome : undefined}
                >
                  <Marchio c={c} nascosto={giro === 1} />
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </section>
  );
}
