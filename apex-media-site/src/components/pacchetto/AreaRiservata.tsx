import { Container } from "@/components/ui/Container";
import { AREA, euro } from "@content/pacchetto-2027";
import { Binario } from "./Scorrimento";

const massimo = Math.max(...AREA.fatturato.map((m) => m.euro), ...AREA.stima.map((m) => m.euro));
const totale = AREA.fatturato.reduce((s, m) => s + m.euro, 0);

/** Istogramma in SVG. Le barre della stima sono gialle e tratteggiate: è una stima, non un dato. */
function Barre({ conStima }: { conStima: boolean }) {
  const mesi = [...AREA.fatturato.map((m) => ({ ...m, stima: false })), ...(conStima ? AREA.stima.map((m) => ({ ...m, stima: true })) : [])];
  const W = 640;
  const H = 250;
  const base = 212;
  const passo = W / mesi.length;
  const larga = Math.min(64, passo * 0.62);
  const descrizione = mesi.map((m) => `${m.mese} ${euro(m.euro)}${m.stima ? " (stima)" : ""}`).join(", ");
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Esempio: ${descrizione}`} className="h-auto max-h-full w-full">
      <line x1="0" y1={base} x2={W} y2={base} stroke="#0b0d14" strokeWidth="2" />
      {mesi.map((m, i) => {
        const h = Math.round((m.euro / massimo) * 168);
        const x = i * passo + (passo - larga) / 2;
        return (
          <g key={m.mese}>
            <rect
              x={x}
              y={base - h}
              width={larga}
              height={h}
              fill={m.stima ? "#ffd84d" : conStima ? "#c9c6bd" : "#1f33ff"}
              fillOpacity={m.stima ? 0.45 : 1}
              stroke={m.stima ? "#0b0d14" : "none"}
              strokeWidth={m.stima ? 2.5 : 0}
              strokeDasharray={m.stima ? "7 5" : undefined}
            />
            <text x={x + larga / 2} y={base - h - 8} textAnchor="middle" fontSize="15" fontWeight="700" fill="#0b0d14" fontFamily="var(--font-mono)">
              {(m.euro / 1000).toLocaleString("it-IT", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}k
            </text>
            <text x={x + larga / 2} y={base + 24} textAnchor="middle" fontSize="15" fontWeight="600" fill="#0b0d14" fontFamily="var(--font-mono)">
              {m.mese.toUpperCase()}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function Finestra({ n }: { n: number }) {
  return (
    <div className="p27-finestra">
      <div className="p27-finestra-barra">
        <i aria-hidden="true" />
        <i aria-hidden="true" />
        <span className="hidden truncate sm:inline">Area riservata</span>
        <span className="p27-esempio">{AREA.avviso}</span>
      </div>
      <div className="p27-schede" aria-hidden="true">
        {AREA.passi.map((p, i) => (
          <span key={p.nome} data-qui={i === n ? "" : undefined}>
            {p.nome}
          </span>
        ))}
      </div>
      <div className="p27-vista">
        {n === 0 && (
          <table className="w-full border-collapse text-left text-[15px]">
            <caption className="sr-only">Contatti di esempio arrivati dal sito, con il loro stato</caption>
            <thead>
              <tr className="font-mono text-[11px] uppercase tracking-[0.08em]">
                <th scope="col" className="border-b-2 border-ink pb-2 pr-3 font-semibold">Nome</th>
                <th scope="col" className="hidden border-b-2 border-ink pb-2 pr-3 font-semibold sm:table-cell">Arrivato da</th>
                <th scope="col" className="hidden border-b-2 border-ink pb-2 pr-3 font-semibold md:table-cell">Richiesta</th>
                <th scope="col" className="border-b-2 border-ink pb-2 text-right font-semibold">Stato</th>
              </tr>
            </thead>
            <tbody>
              {AREA.contatti.map((c) => (
                <tr key={c.nome}>
                  <th scope="row" className="border-b border-ink/20 py-2.5 pr-3 font-semibold">{c.nome}</th>
                  <td className="hidden border-b border-ink/20 py-2.5 pr-3 sm:table-cell">{c.contatto}</td>
                  <td className="hidden border-b border-ink/20 py-2.5 pr-3 md:table-cell">{c.richiesta}</td>
                  <td className="border-b border-ink/20 py-2.5 text-right">
                    <span className="p27-stato" data-stato={c.stato}>{c.stato}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {n === 1 && (
          <div className="grid gap-6 md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] md:items-end">
            <div>
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em]">Incassato, ultimi 6 mesi</p>
              <p className="mt-1 font-display text-[clamp(34px,1rem+3vw,60px)] leading-none">{euro(totale)}</p>
              <div className="mt-3">
                <Barre conStima={false} />
              </div>
            </div>
            <div>
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em]">Da quali servizi</p>
              <ul role="list" className="mt-3 grid gap-3">
                {AREA.servizi.map((s) => (
                  <li key={s.nome} className="text-[15px] font-semibold">
                    <span className="flex justify-between">
                      <span>{s.nome}</span>
                      <span className="font-mono">{s.quota}%</span>
                    </span>
                    <span className="mt-1 block h-3 border-2 border-ink">
                      <span className="block h-full bg-elettrico" style={{ width: `${s.quota}%` }} />
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
        {n === 2 && (
          <div>
            <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em]">Stima dei prossimi 3 mesi</p>
              <p className="flex items-center gap-4 font-mono text-[11px] font-semibold uppercase tracking-[0.06em]">
                <span className="flex items-center gap-1.5">
                  <span className="block size-3 bg-[#c9c6bd]" aria-hidden="true" /> Incassato
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="block size-3 border-2 border-dashed border-ink bg-giallo/50" aria-hidden="true" /> Stima
                </span>
              </p>
            </div>
            <div className="mt-3">
              <Barre conStima />
            </div>
            <p className="mt-2 text-[14px] font-medium leading-snug">Stima calcolata sui dati inseriti: aiuta a decidere, non è un risultato promesso.</p>
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * 4.3 Dentro l'area riservata: tutta larga, blu elettrico. Una finestra grande che sul computer resta ferma
 * mentre scorri e cambia contenuto in tre passi (Clienti, Fatturato, Previsioni); sul telefono le tre finestre
 * sono una sotto l'altra, ciascuna con il suo testo. La finestra è HTML + SVG con dati dimostrativi.
 */
export function AreaRiservata({ as: Titolo = "h2" }: { as?: "h1" | "h2" }) {
  return (
    <section id="area-riservata" aria-labelledby="p27-area" className="p27-area">
      <Container className="pt-16 lg:pt-24">
        <Titolo id="p27-area" className="p27-h2 max-w-[18ch] !leading-[1.1]" data-entra>
          {AREA.titolo}
        </Titolo>
      </Container>
      <Binario>
        <div className="p27-palco">
          <Container className="py-10 lg:py-6">
            <ol role="list" className="p27-passi">
              {AREA.passi.map((p, i) => (
                <li key={p.nome} className="p27-passo" data-n={i}>
                  <Finestra n={i} />
                  <div className="p27-passo-testo">
                    <strong>
                      <span className="mr-3 font-mono text-[0.42em] font-semibold tracking-[0.06em] text-giallo">0{i + 1}</span>
                      {p.nome}
                    </strong>
                    <p>{p.testo}</p>
                  </div>
                </li>
              ))}
            </ol>
          </Container>
        </div>
      </Binario>
      <div className="h-10 lg:h-16" aria-hidden="true" />
    </section>
  );
}
