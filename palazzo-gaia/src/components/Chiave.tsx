/** Chiave ritagliata con la targa d'ottone: il numero della camera è testo vero, non disegnato nella foto. */
export function Chiave({ numero, className = "" }: { numero: string; className?: string }) {
  return (
    <span className={`chiave ${className}`} aria-hidden>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/img/ritagli/chiave.webp" width={402} height={1062} alt="" loading="lazy" />
      <b>{numero}</b>
    </span>
  );
}
