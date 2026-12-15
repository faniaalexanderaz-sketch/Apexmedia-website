// Testo con due anime: il CSS mostra quella della modalità attiva (html[data-modo]).
// Tutte e due stanno nella pagina, così il primo disegno è già giusto e non ci sono lampi.

export function D({ v }: { v: { giorno: React.ReactNode; notte: React.ReactNode } }) {
  return (
    <>
      <span className="g">{v.giorno}</span>
      <span className="n">{v.notte}</span>
    </>
  );
}
