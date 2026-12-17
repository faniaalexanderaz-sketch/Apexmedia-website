import { CLIENTI, type Cliente } from "@/data/clienti";

/** Ogni marchio ha il suo carattere, tutti nello stesso grigio. */
const STILI: Record<Cliente["stile"], { marchio: string; sotto?: string }> = {
  iqos: { marchio: "font-sans text-[30px] font-extrabold tracking-[0.32em]" },
  bagnarino: {
    marchio: "font-sans text-[27px] font-semibold tracking-tight",
    sotto: "font-sans text-[9px] font-semibold uppercase tracking-[0.22em]",
  },
  essenza: {
    marchio: "loghi-serif text-[24px] uppercase tracking-[0.08em]",
    sotto: "loghi-serif text-[10px] uppercase tracking-[0.3em]",
  },
  fioreria: {
    marchio: "loghi-serif text-[28px] italic",
    sotto: "loghi-serif text-[10px] uppercase tracking-[0.35em]",
  },
  attounico: {
    marchio: "font-display text-[32px] uppercase leading-none tracking-wide",
    sotto: "font-sans text-[9px] font-bold uppercase tracking-[0.25em]",
  },
  starclean: {
    marchio: "font-sans text-[26px] font-extrabold italic tracking-tight",
    sotto: "font-sans text-[9px] font-semibold uppercase tracking-[0.22em]",
  },
  ybd: {
    marchio:
      "font-sans text-[34px] font-extrabold leading-none tracking-[-0.04em]",
    sotto: "font-sans text-[9px] font-semibold uppercase tracking-[0.4em]",
  },
  aurum: { marchio: "loghi-serif text-[24px] uppercase tracking-[0.4em]" },
};

function Marchio({ c }: { c: Cliente }) {
  const s = STILI[c.stile];
  return (
    <span className="flex flex-col items-center justify-center whitespace-nowrap px-8 text-ink/45 sm:px-12">
      <span className={`leading-none ${s.marchio}`}>
        {c.stile === "starclean" ? (
          <>
            <span aria-hidden="true" className="mr-1 text-[0.8em] not-italic">
              ★
            </span>
            {c.marchio}
          </>
        ) : c.stile === "bagnarino" ? (
          <>
            <span
              aria-hidden="true"
              className="mr-2 inline-block size-[0.85em] rounded-r-full bg-current align-[-0.08em]"
            />
            {c.marchio}
          </>
        ) : (
          c.marchio
        )}
      </span>
      {c.sotto && s.sotto ? (
        <span className={`mt-1.5 leading-none ${s.sotto}`}>{c.sotto}</span>
      ) : null}
    </span>
  );
}

/**
 * Fascia sotto l'hero con i marchi dei clienti in grigio che scorrono piano.
 * Solo CSS (classe .loghi-nastro in globals.css): si ferma al passaggio del mouse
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
                  className="flex h-16 items-center"
                  title={giro === 0 ? c.nome : undefined}
                >
                  <Marchio c={c} />
                  <span className="sr-only">{c.nome}</span>
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </section>
  );
}
