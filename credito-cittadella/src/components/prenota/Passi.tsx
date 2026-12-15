/** Barra di avanzamento a passi: dice dove sei, quanti ne mancano, e permette di tornare indietro. */
export function Passi({ passi, corrente, vai }: { passi: string[]; corrente: number; vai: (i: number) => void }) {
  return (
    <nav aria-label="Avanzamento della prenotazione" className="mt-2">
      <p className="text-[0.95rem] text-avorio/85">
        Passo <span className="cifre font-semibold text-avorio">{Math.min(corrente + 1, passi.length)}</span> di <span className="cifre">{passi.length}</span>
        <span className="sr-only">: {passi[corrente]}</span>
      </p>
      <ol className="mt-3 grid gap-1.5" style={{ gridTemplateColumns: `repeat(${passi.length}, minmax(0, 1fr))` }}>
        {passi.map((p, i) => {
          const fatto = i < corrente;
          return (
            <li key={p} className="min-w-0">
              <button
                type="button"
                disabled={!fatto}
                onClick={() => vai(i)}
                aria-current={i === corrente ? "step" : undefined}
                className="group block w-full text-left disabled:cursor-default"
              >
                <span
                  className={`block h-1 rounded-full transition-colors duration-500 ${i < corrente ? "bg-ottone" : i === corrente ? "bg-avorio" : "bg-avorio/25"}`}
                />
                <span className={`mt-2 hidden truncate text-[0.85rem] md:block ${i === corrente ? "font-semibold text-avorio" : fatto ? "text-ottone-chiaro group-hover:underline" : "text-avorio/60"}`}>
                  {p}
                  {fatto && <span className="sr-only"> (fatto, torna a questo passo)</span>}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
