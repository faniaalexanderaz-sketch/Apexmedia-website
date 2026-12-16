// Gli schienali della fila davanti, in controluce: tengono lo spettatore "seduto in sala".
export default function Poltrone() {
  const n = 9;
  const w = 1600 / n;
  return (
    <svg className="poltrone" viewBox="0 0 1600 200" preserveAspectRatio="xMidYMax slice" aria-hidden>
      <defs>
        <linearGradient id="bordo" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#6a2228" stopOpacity="0.75" />
          <stop offset="0.05" stopColor="#3a0c10" />
          <stop offset="0.24" stopColor="#140809" />
          <stop offset="1" stopColor="#0B0A09" />
        </linearGradient>
        <radialGradient id="testa" cx="0.5" cy="0.35" r="0.6">
          <stop offset="0" stopColor="#141210" />
          <stop offset="1" stopColor="#070605" />
        </radialGradient>
      </defs>
      {/* due teste di spettatori, di spalle */}
      <ellipse cx={w * 1.55} cy="74" rx="34" ry="42" fill="url(#testa)" />
      <path d={`M${w * 1.55 - 70} 200 Q ${w * 1.55 - 60} 110 ${w * 1.55} 108 Q ${w * 1.55 + 60} 110 ${w * 1.55 + 70} 200Z`} fill="#080706" />
      <ellipse cx={w * 6.6} cy="80" rx="31" ry="38" fill="url(#testa)" />
      <path d={`M${w * 6.6 - 36} 60 Q ${w * 6.6} 22 ${w * 6.6 + 36} 60 Z`} fill="#0e0c0b" />
      <path d={`M${w * 6.6 - 66} 200 Q ${w * 6.6 - 58} 112 ${w * 6.6} 110 Q ${w * 6.6 + 58} 112 ${w * 6.6 + 66} 200Z`} fill="#080706" />
      {Array.from({ length: n }, (_, i) => {
        const x = i * w + (i >= Math.floor(n / 2) ? 34 : 0) - 17;
        const y = 104 + (i % 2) * 3;
        return (
          <g key={i}>
            <path d={`M${x + 10} 200 L${x + 8} ${y + 20} Q ${x + 8} ${y} ${x + 30} ${y} L${x + w - 30} ${y} Q ${x + w - 8} ${y} ${x + w - 8} ${y + 20} L${x + w - 10} 200 Z`} fill="url(#bordo)" />
            <rect x={x + w / 2 - 9} y={y + 14} width="18" height="7" rx="1.5" fill="#6F6A63" opacity="0.28" />
          </g>
        );
      })}
    </svg>
  );
}
