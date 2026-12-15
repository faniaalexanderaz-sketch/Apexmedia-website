// Il wordmark "Vetro": la parola è spezzata da una crepa diagonale e la metà destra scivola di un pelo.
// Di giorno è in Gloock, di notte in Anton maiuscolo.

const CREPA_SX = "0,0 61,0 57,13 64,19 56,31 60,44 0,44";
const CREPA_DX = "61,0 140,0 140,44 60,44 56,31 64,19 57,13";

function Parola({ id, testo, classe }: { id: string; testo: string; classe: string }) {
  return (
    <g className={classe} aria-hidden="true">
      <g clipPath={`url(#${id}-sx)`}>
        <text x="70" y="34" textAnchor="middle" className="logo-testo">{testo}</text>
      </g>
      <g clipPath={`url(#${id}-dx)`} transform="translate(1.6 1.4) rotate(1.2 70 22)">
        <text x="70" y="34" textAnchor="middle" className="logo-testo">{testo}</text>
      </g>
    </g>
  );
}

export function Logo({ id = "lg" }: { id?: string }) {
  return (
    <svg className="logo" viewBox="0 0 140 44" role="img" aria-label="Vetro">
      <defs>
        <clipPath id={`${id}-sx`}><polygon points={CREPA_SX} /></clipPath>
        <clipPath id={`${id}-dx`}><polygon points={CREPA_DX} /></clipPath>
      </defs>
      <Parola id={id} testo="Vetro" classe="g" />
      <Parola id={id} testo="VETRO" classe="n" />
      <polyline className="logo-crepa" points="61,2 57,13 64,19 56,31 60,42" fill="none" />
    </svg>
  );
}
