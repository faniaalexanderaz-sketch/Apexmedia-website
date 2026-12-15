import Image from "next/image";
import { GALLERIA, STORIA } from "@/data/officina";
import Colonne from "../Colonne";
import Testata from "../Testata";
import Esploso from "../Esploso";
import { LEGENDA_GOMMA, Pneumatico } from "../Disegni";

const OGGI = 2026;
const INIZIO = Number(STORIA[0].anno);
const pos = (anno: number) => ((anno - INIZIO) / (OGGI - INIZIO)) * 100;

export default function Officina() {
  return (
    <section id="officina" data-tav="05" className="tavola" aria-labelledby="titolo-officina">
      <Colonne />
      <Testata tav="05" titolo="L'officina" nota="Foto: Unsplash · in giallo il dettaglio che conta" />
      <div className="griglia relative py-10 md:py-14">
        <h2 id="titolo-officina" className="t-espanso col-span-12 text-[clamp(30px,4.4vw,60px)] lg:col-span-9">
          Gli attrezzi giusti, tarati. <span className="font-[400]">Le mani, le stesse da tre generazioni.</span>
        </h2>

        <div className="col-span-12 mt-10 grid gap-x-6 gap-y-10 md:grid-cols-2">
          {GALLERIA.map((g, i) => (
            <figure key={g.file} className={i % 2 ? "md:mt-16" : ""}>
              <div className="relative aspect-[4/3] overflow-hidden border-[1.5px] border-nero bg-nero">
                <Image
                  src={`/img/${g.file}.webp`}
                  alt={g.alt}
                  fill
                  sizes="(min-width: 768px) 46vw, 92vw"
                  quality={62}
                  className="object-cover"
                />
                {/* unico elemento in giallo: il dettaglio di mestiere */}
                <svg viewBox="0 0 100 75" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden="true">
                  <ellipse
                    cx={g.evidenza.x}
                    cy={g.evidenza.y * 0.75}
                    rx={g.evidenza.r}
                    ry={g.evidenza.r * 1.0}
                    fill="none"
                    stroke="var(--giallo)"
                    strokeWidth={3}
                    vectorEffect="non-scaling-stroke"
                  />
                </svg>
                <span
                  className="absolute bg-giallo px-1.5 py-0.5 font-mono text-[12px] text-nero"
                  style={{
                    // l'etichetta sta dal lato con più spazio, sopra il cerchio
                    ...(g.evidenza.x > 60
                      ? { right: `${100 - g.evidenza.x + g.evidenza.r * 0.9}%` }
                      : { left: `${g.evidenza.x + g.evidenza.r * 0.9}%` }),
                    top: `${Math.max(g.evidenza.y - g.evidenza.r * 1.6, 3)}%`,
                  }}
                  aria-hidden="true"
                >
                  {g.evidenza.testo}
                </span>
                <span className="absolute left-0 top-0 bg-carta px-2 py-1 font-mono text-[12px] text-nero">{g.rif}</span>
              </div>
              <figcaption className="mt-3 grid grid-cols-[1fr] gap-1 border-t border-nero pt-2">
                <span className="t-largo text-[20px]">{g.titolo}</span>
                <span className="font-mono text-[13px] text-blu">{g.dati}</span>
                <span className="text-[15px]">{g.nota}</span>
              </figcaption>
            </figure>
          ))}
        </div>

        {/* storia come una quota: le distanze tra le date sono in scala */}
        <div className="col-span-12 mt-20">
          <h3 className="t-etichetta text-[14px]">Quota storica · 1962 → oggi, in scala</h3>
          <ol className="relative mt-6 border-l-[1.5px] border-nero pl-6 md:mt-12 md:h-[300px] md:border-l-0 md:pl-0">
            <li className="pointer-events-none absolute inset-x-0 top-0 hidden md:block" aria-hidden="true">
              <svg className="disegno h-10 w-full overflow-visible">
                <line x1="0" y1="20" x2="100%" y2="20" className="quota" />
                {[...STORIA.map((s) => pos(Number(s.anno))), 100].map((p, i) => (
                  <line key={i} x1={`${p}%`} y1="6" x2={`${p}%`} y2="34" className="quota" />
                ))}
                {STORIA.map((s, i) => {
                  const a = Number(s.anno);
                  const b = i + 1 < STORIA.length ? Number(STORIA[i + 1].anno) : OGGI;
                  return (
                    <text key={s.anno} x={`${(pos(a) + pos(b)) / 2}%`} y="14" textAnchor="middle">
                      {b - a} anni
                    </text>
                  );
                })}
              </svg>
            </li>
            {STORIA.map((s, i) => {
              const ultima = i === STORIA.length - 1;
              return (
              <li
                key={s.anno}
                className={`relative pb-8 md:absolute md:w-[min(30%,340px)] md:pb-0 ${ultima ? "md:right-[var(--dx)] md:top-[150px] md:text-right md:border-r md:border-blu md:pr-3" : "md:left-[var(--pos)] md:top-12 md:pl-3"}`}
                style={{ ["--pos" as string]: `${pos(Number(s.anno))}%`, ["--dx" as string]: `calc(${100 - pos(Number(s.anno))}% + 12px)` }}
              >
                <span className="absolute -left-[31px] top-2 size-3 border-[1.5px] border-nero bg-giallo md:hidden" aria-hidden="true" />
                <p className="font-mono text-[40px] font-semibold leading-none md:text-[48px]">{s.anno}</p>
                <p className="t-largo mt-2 text-[20px]">{s.titolo}</p>
                <p className="mt-1 text-[15px]">{s.testo}</p>
              </li>
              );
            })}
            <li className="font-mono text-[13px] text-grigio md:absolute md:right-0 md:top-12 md:text-right">
              oggi
              <br />
              dicembre {OGGI}
            </li>
          </ol>
        </div>

        <figure className="col-span-12 mt-16 grid items-center gap-6 md:grid-cols-12">
          <div className="md:col-span-8 md:-ml-[var(--margine)]">
            <Esploso modo="monta" inizio="top 85%" fine="center 45%">
              <Pneumatico />
            </Esploso>
          </div>
          <figcaption className="md:col-span-4">
            <p className="t-etichetta text-grigio">DIS. 05.1 · ruota, cambio stagionale</p>
            <p className="t-largo mt-2 text-[22px]">Cambio gomme da 40 €, equilibratura compresa.</p>
            <ul className="mt-3 border-t border-nero pt-2 font-mono text-[12px]">
              {LEGENDA_GOMMA.map(([n, t]) => (
                <li key={n}>
                  <b className="font-semibold">{n}</b> · {t}
                </li>
              ))}
            </ul>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
