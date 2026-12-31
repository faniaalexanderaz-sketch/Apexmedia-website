import Link from "next/link";
export default function NonTrovata() {
  return <main className="rotto"><h1>Pagina non trovata</h1><p>L&apos;indirizzo non è giusto o non è più attivo.</p><Link className="tasto" href="/">Torna all&apos;inizio</Link></main>;
}
