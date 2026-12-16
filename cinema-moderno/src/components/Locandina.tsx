import type { Film } from "@data/film";
import Foto from "./Foto";

// Locandine originali "da festival": una foto o un segno grafico, uno o due colori, titolo enorme.
function Segno({ segno }: { segno: string }) {
  switch (segno) {
    case "onde":
      return (
        <svg viewBox="0 0 200 300" preserveAspectRatio="none" aria-hidden>
          {Array.from({ length: 22 }, (_, i) => (
            <path key={i} d={`M-10 ${60 + i * 9} q 25 ${i % 2 ? 7 : -7} 50 0 t 50 0 t 50 0 t 50 0 t 50 0`} fill="none" stroke="currentColor" strokeWidth={i > 14 ? 2.2 : 0.9} opacity={0.25 + i / 30} />
          ))}
        </svg>
      );
    case "orologio":
      return <div className="segno-ore" aria-hidden>4:12</div>;
    case "riflesso":
      return <div className="segno-riflesso" aria-hidden />;
    case "confine":
      return (
        <svg viewBox="0 0 200 300" preserveAspectRatio="none" aria-hidden>
          <rect x="0" y="0" width="100" height="300" fill="currentColor" opacity="0.92" />
          <line x1="100" y1="0" x2="100" y2="300" stroke="currentColor" strokeWidth="1.2" strokeDasharray="6 7" />
          <circle cx="132" cy="214" r="5" fill="currentColor" />
        </svg>
      );
    case "mulino":
      return (
        <svg viewBox="0 0 200 300" aria-hidden>
          <g transform="translate(118 150)" fill="currentColor">
            <rect x="-2" y="0" width="4" height="160" />
            {[0, 120, 240].map((a) => (
              <path key={a} transform={`rotate(${a + 8})`} d="M0 0 L-5 -6 Q -3 -78 0 -96 Q 4 -70 6 -6 Z" />
            ))}
            <circle r="7" />
          </g>
        </svg>
      );
    case "fornace":
      return (
        <svg viewBox="0 0 200 300" aria-hidden>
          {Array.from({ length: 9 }, (_, i) => (
            <circle key={i} cx="100" cy="128" r={12 + i * 11} fill="none" stroke="currentColor" strokeWidth={i === 0 ? 14 : 1} opacity={1 - i * 0.09} />
          ))}
        </svg>
      );
    default:
      return null;
  }
}

export default function Locandina({ film, sizes = "30vw", className = "" }: { film: Film; sizes?: string; className?: string }) {
  const l = film.locandina;
  const titolo = film.titolo.toUpperCase().split(" ");
  // a capo a mano: parole corte si attaccano alla successiva
  const righe: string[] = [];
  for (const p of titolo) {
    const ult = righe[righe.length - 1];
    if (ult && (ult.length <= 3 || p.length <= 2) && (ult + " " + p).length <= 12) righe[righe.length - 1] = ult + " " + p;
    else righe.push(p);
  }
  return (
    <figure className={`locandina tinta-${l.tinta} ${l.tipo === "foto" ? "con-foto" : `con-segno segno-${l.segno}`} ${className}`} aria-label={`Locandina di ${film.titolo}`}>
      <div className="loc-fondo">
        {l.tipo === "foto" ? <Foto nome={l.foto} alt="" sizes={sizes} fuoco={l.fuoco} /> : <Segno segno={l.segno} />}
      </div>
      <div className="loc-testa">
        <span>Un film di {film.regia}</span>
        <span>{film.anno}</span>
      </div>
      <h3 className="loc-titolo" data-lettere={righe.join("").length}>
        {righe.map((r, i) => (
          <span key={i}>{r}</span>
        ))}
      </h3>
      {l.tipo === "segno" && l.segno === "riflesso" && (
        <div className="loc-titolo loc-specchio" aria-hidden>
          {righe.map((r, i) => (
            <span key={i}>{r}</span>
          ))}
        </div>
      )}
      <figcaption className="loc-piede">
        <span>{film.originale ?? film.paese}</span>
        <span>{film.durata}′</span>
      </figcaption>
    </figure>
  );
}
