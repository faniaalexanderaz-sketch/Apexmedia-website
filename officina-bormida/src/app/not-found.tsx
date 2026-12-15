import Link from "next/link";
import Header from "@/components/Header";
import Colonne from "@/components/Colonne";

export default function NonTrovata() {
  return (
    <>
      <Header />
      <main id="contenuto" className="tavola !border-t-0">
        <Colonne />
        <div className="testata-tav relative">
          <span className="t-etichetta bg-nero px-1.5 py-0.5 text-carta">Errore 404</span>
          <span className="t-etichetta">Tavola mancante</span>
        </div>
        <div className="relative grid items-center gap-10 py-14 md:grid-cols-2">
          <div>
            <h1 className="t-espanso text-[clamp(34px,5vw,72px)]">Pagina rimasta senza benzina.</h1>
            <p className="mt-4 max-w-[44ch] text-[17px]">
              L&apos;indirizzo che hai aperto non porta da nessuna parte. Forse è cambiato, forse c&apos;è un errore di battitura.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/" className="btn btn-giallo">
                Torna all&apos;officina
              </Link>
              <Link href="/preventivo" className="btn btn-carta">
                Calcola un preventivo
              </Link>
            </div>
          </div>
          {/* lancetta della benzina sulla riserva */}
          <svg viewBox="0 0 300 200" className="disegno mx-auto w-full max-w-[420px]" role="img" aria-label="Indicatore del carburante con la lancetta sulla riserva">
            <path d="M40 170 A110 110 0 0 1 260 170" className="l" />
            {Array.from({ length: 9 }, (_, i) => {
              const a = Math.PI + (i * Math.PI) / 8;
              const r1 = i % 4 === 0 ? 88 : 96;
              return (
                <line
                  key={i}
                  x1={+(150 + r1 * Math.cos(a)).toFixed(2)}
                  y1={+(170 + r1 * Math.sin(a)).toFixed(2)}
                  x2={+(150 + 110 * Math.cos(a)).toFixed(2)}
                  y2={+(170 + 110 * Math.sin(a)).toFixed(2)}
                  className="l"
                />
              );
            })}
            <path d="M40 170 A110 110 0 0 1 56.3 112.6 L71 121 A92 92 0 0 0 58 170 Z" fill="var(--rosso)" />
            <line x1="150" y1="170" x2="62" y2="160" stroke="var(--nero)" strokeWidth="4" strokeLinecap="square" />
            <circle cx="150" cy="170" r="9" className="l pieno-giallo" />
            <text x="40" y="192" textAnchor="middle" className="num" style={{ fontSize: 16 }}>
              E
            </text>
            <text x="260" y="192" textAnchor="middle" className="num" style={{ fontSize: 16 }}>
              F
            </text>
          </svg>
        </div>
      </main>
    </>
  );
}
