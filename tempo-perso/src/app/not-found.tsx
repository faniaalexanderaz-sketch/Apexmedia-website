import Link from "next/link";

export default function NonTrovata() {
  return (
    <main className="avorio-page" style={{ minHeight: "100svh", display: "grid", placeItems: "center", padding: "120px 20px", textAlign: "center" }}>
      <div style={{ display: "grid", gap: 26, justifyItems: "center" }}>
        <svg viewBox="0 0 100 100" width="180" height="180" aria-hidden="true">
          <circle cx="50" cy="50" r="48" fill="#121314" />
          <circle cx="50" cy="50" r="46.5" fill="none" stroke="#B9A27A" strokeWidth="0.8" />
          {Array.from({ length: 12 }, (_, i) => (
            <line key={i} x1="50" y1="6" x2="50" y2="12" stroke="#F1ECE2" strokeWidth="1.4" transform={`rotate(${i * 30} 50 50)`} />
          ))}
          <path d="M50 54 L48.4 50 L50 27 L51.6 50 Z" fill="#F1ECE2" transform="rotate(124 50 50)" />
          <path d="M50 55 L48.9 50 L50 12 L51.1 50 Z" fill="#F1ECE2" transform="rotate(24 50 50)" />
          <line x1="50" y1="58" x2="50" y2="10" stroke="#B9A27A" strokeWidth="0.6" transform="rotate(242 50 50)" />
          <circle cx="50" cy="50" r="2" fill="#B9A27A" />
        </svg>
        <p className="mono">Errore 404 · il bilanciere si è fermato</p>
        <h1 className="t-xl">Questo minuto si è perso.</h1>
        <p className="corpo">La pagina che cerchi non c&apos;è più, o non c&apos;è mai stata. Succede anche agli orologi migliori.</p>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center" }}>
          <Link href="/" className="corona-btn" style={{ background: "#121314", color: "#F1ECE2" }}><span className="tacche" /> Torna in bottega</Link>
          <Link href="/collezione" className="corona-btn vuoto"><span>La collezione</span></Link>
        </div>
      </div>
    </main>
  );
}
