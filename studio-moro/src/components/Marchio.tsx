/** Il marchio. In testata è la sigla (una M nel riquadro cielo): il nome intero è già il titolo
    dell'apertura, e accanto alla sigla compare solo quando la pagina è scesa. Nel piede è scritto per esteso. */
export function Marchio({ sigla = false }: { sigla?: boolean }) {
  if (!sigla) {
    return (
      <span className="marchio-testo">
        <b>Studio Dentistico Maffei</b>
      </span>
    );
  }
  return (
    <span className="marchio-sigla">
      <svg viewBox="0 0 64 64" width="40" height="40" aria-hidden focusable="false">
        <rect width="64" height="64" rx="14" fill="#D6E9F8" />
        <path d="M15 46V19h5.4l11.6 17.6L43.6 19H49v27h-5.2V28.6L33.4 44h-2.8L20.2 28.6V46z" fill="#12233A" />
      </svg>
      <b>Studio Maffei</b>
    </span>
  );
}
