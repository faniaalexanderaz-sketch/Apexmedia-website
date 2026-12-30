/** Il marchio è solo scritto: nome in Hedvig Letters Serif, riga piccola sotto. */
export function Marchio({ riga = true }: { riga?: boolean }) {
  return (
    <span className="marchio-testo">
      <b>Moro &amp; Associati</b>
      {riga && <span>Studio dentistico · Alessandria</span>}
    </span>
  );
}
