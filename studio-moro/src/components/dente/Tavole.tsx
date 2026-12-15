import { PASSI_DENTE } from "@data/dente";

// Il dente in sezione disegnato a mano in SVG: fallback per movimento ridotto,
// dispositivi deboli o senza WebGL. Stesse parole della versione 3D.

const C = { smalto: "#F4F1EC", dentina: "#E3D3B5", polpa: "#D98B73", radice: "#CDBE9E", metallo: "#AEB7B3", osso: "#2A5545" };

const CORONA = "M60 132 C50 104 46 72 56 52 C64 38 80 42 92 34 C100 30 108 30 116 34 C128 42 144 38 150 54 C158 76 152 106 142 132 Z";
const RADICE = "M62 128 C66 182 80 242 96 282 C99 287 104 287 106 281 C122 242 136 182 140 128 Z";
const DENTINA = "M72 132 C66 106 64 82 72 64 C80 56 92 58 100 50 C108 58 122 56 130 66 C138 84 134 108 128 132 C126 182 116 230 102 268 C100 272 98 272 96 268 C84 230 74 182 72 132 Z";
const POLPA = "M87 122 C84 102 84 88 90 78 C94 86 97 92 100 92 C103 92 106 86 110 78 C117 88 116 102 113 122 C111 172 106 222 101 258 C100 261 99 261 98 258 C94 222 89 172 87 122 Z";

export function TavolaDente({ evidenza, titolo }: { evidenza: (typeof PASSI_DENTE)[number]["id"]; titolo: string }) {
  const op = (quale: string) => (evidenza === quale ? 1 : 0.22);
  const impianto = evidenza === "impianto";
  return (
    <svg viewBox="0 0 200 310" role="img" aria-label={`Sezione di un dente: ${titolo}`}>
      <rect x="0" y="128" width="200" height="182" fill={C.osso} opacity="0.55" />
      {impianto ? (
        <>
          <path d={CORONA} fill={C.smalto} />
          <path d="M84 132 L116 132 L112 150 L88 150 Z" fill={C.metallo} />
          <path d="M86 150 L114 150 L110 262 Q100 276 90 262 Z" fill={C.metallo} />
          {Array.from({ length: 9 }, (_, i) => (
            <path key={i} d={`M${84 + i * 0.4} ${160 + i * 11} L${116 - i * 0.4} ${155 + i * 11}`} stroke="#7E8A85" strokeWidth="3" strokeLinecap="round" />
          ))}
        </>
      ) : (
        <>
          <path d={RADICE} fill={C.radice} opacity={op("radice")} />
          <path d={DENTINA} fill={C.dentina} opacity={op("interno")} />
          <path d={POLPA} fill={C.polpa} opacity={op("interno")} />
          <path d={CORONA} fill={C.smalto} opacity={op("smalto")} />
          {evidenza === "smalto" && <path d={DENTINA} fill={C.dentina} opacity="0.35" />}
        </>
      )}
    </svg>
  );
}

export function Tavole() {
  return (
    <ol className="tavole">
      {PASSI_DENTE.map((p) => (
        <li key={p.id} className="tavola">
          <TavolaDente evidenza={p.id} titolo={p.titolo} />
          <p className="occhiello">{p.titolo}</p>
          <p className="t-m" style={{ fontWeight: 500 }}>{p.testo}</p>
          <p className="piccolo">{p.nota}</p>
        </li>
      ))}
    </ol>
  );
}

/** Il dente intero, fermo: segnaposto mentre il 3D si carica. */
export function DenteFermo() {
  return (
    <svg viewBox="40 20 130 280" aria-hidden>
      <path d={RADICE} fill={C.radice} />
      <path d={CORONA} fill={C.smalto} />
    </svg>
  );
}
