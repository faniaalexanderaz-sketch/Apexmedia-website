import Link from "next/link";
import { MESTIERE } from "@/data/officina";
import { GRUPPI, PREZZO_DIAGNOSI, SERVIZI, durata, euro, type Servizio } from "@/data/listino";
import { Freccia } from "../Icone";

const PEZZI: Record<string, { src: string; alt: string; w: number; h: number; classe: string } | undefined> = {
  tagliando: { src: "/ritagli/olio.webp", alt: "Tanica d'olio motore da cinque litri e filtro dell'olio nuovo", w: 1400, h: 1263, classe: "pezzo-olio" },
  freni: { src: "/ritagli/freno.webp", alt: "Disco freno forato con la pinza rossa montata", w: 1250, h: 1400, classe: "pezzo-freno" },
  gomme: { src: "/ritagli/pila.webp", alt: "Quattro gomme impilate, pronte per il cambio di stagione", w: 971, h: 1400, classe: "pezzo-pila" },
};

function Riga({ s }: { s: Servizio }) {
  return (
    <li>
      <Link href={`/preventivo?servizio=${s.codice}`} className="riga-listino grid grid-cols-[1fr_auto] items-end gap-x-4 border-b border-[var(--filo-forte)] py-4 no-underline lg:py-5">
        <span>
          <span className="t-largo block text-[26px] lg:text-[34px]">{s.nome}</span>
          <span className="riga-sotto mt-1 block text-[16px] text-grafite">
            {s.descrizione}
            {s.minuti ? `. Circa ${durata(s.minuti)}.` : "."}
          </span>
        </span>
        <span className="flex items-end gap-3 text-right">
          <span>
            <span className="riga-sotto block text-[14px] font-semibold text-grafite">{s.fisso ? (s.unita ?? "prezzo fisso") : "da"}</span>
            <span className="t-prezzo block text-[clamp(46px,8.4vw,84px)]">{euro(s.da)}</span>
          </span>
          <Freccia className="riga-freccia mb-3 hidden lg:block" size={26} />
        </span>
        <span className="sr-only">: apri il preventivo con questo lavoro</span>
      </Link>
    </li>
  );
}

export default function Listino() {
  return (
    <section id="listino" className="fascia bg-white pb-20 pt-16 lg:pb-28 lg:pt-28" aria-labelledby="titolo-listino">
      <div className="dentro">
        <div className="grid gap-5 lg:grid-cols-12 lg:items-end">
          <h2 id="titolo-listino" className="t-espanso text-[clamp(46px,7.4vw,104px)] lg:col-span-7">
            Quanto costa, scritto prima
          </h2>
          <p className="max-w-[46ch] text-[17px] lg:col-span-4 lg:col-start-9 lg:pb-2">
            Il prezzo &quot;da&quot; vale per un&apos;utilitaria. Tocca una riga: si apre il preventivo con quel lavoro già scelto e il prezzo
            per la tua auto.
          </p>
        </div>

        {GRUPPI.map((g, i) => {
          const pezzo = PEZZI[g.chiave];
          const righe = g.codici.map((c) => SERVIZI.find((s) => s.codice === c)).filter((s): s is Servizio => Boolean(s));
          const aDestra = i % 2 === 1;
          return (
            <div key={g.chiave} className={`gruppo ${pezzo ? "gruppo-con-pezzo" : ""} lg:grid lg:grid-cols-12 lg:gap-x-8`}>
              <div className={`gruppo-lato lg:col-span-4 ${aDestra ? "lg:order-2" : ""}`}>
                <h3 className="t-espanso gruppo-nome text-[clamp(38px,5vw,68px)]">{g.nome}</h3>
                {pezzo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={pezzo.src}
                    alt={pezzo.alt}
                    width={pezzo.w}
                    height={pezzo.h}
                    loading="lazy"
                    decoding="async"
                    className={`pezzo ritaglio-ombra ${pezzo.classe} ${aDestra ? "pezzo-dx" : ""}`}
                  />
                ) : (
                  <div className="mt-5 hidden max-w-[34ch] lg:block">
                    <p className="text-[17px]">
                      <strong className="font-semibold">Sai già cosa ti serve?</strong> Scegli giorno e ora: il prezzo te lo confermiamo
                      all&apos;accettazione.
                    </p>
                    <Link href="/prenota" className="btn btn-linea mt-4">
                      Prenota il tagliando
                    </Link>
                  </div>
                )}
              </div>
              <ul className="gruppo-righe lg:col-span-8" aria-label={g.nome}>
                {righe.map((s) => (
                  <Riga key={s.codice} s={s} />
                ))}
                {g.chiave === "altro" ? (
                  <li className="grid grid-cols-[1fr_auto] items-end gap-x-4 border-b border-[var(--filo-forte)] py-4 lg:py-5">
                    <span>
                      <span className="t-largo block text-[26px] lg:text-[34px]">Diagnosi di un sintomo</span>
                      <span className="mt-1 block text-[16px] text-grafite">Se poi fai la riparazione da noi, la scaliamo dal conto. Circa 30 min.</span>
                    </span>
                    <span className="text-right lg:pr-[38px]">
                      <span className="block text-[14px] font-semibold text-grafite">prezzo fisso</span>
                      <span className="t-prezzo block text-[clamp(46px,8.4vw,84px)]">{euro(PREZZO_DIAGNOSI)}</span>
                    </span>
                  </li>
                ) : null}
              </ul>
            </div>
          );
        })}

        <div className="mt-8 lg:hidden">
          <p className="text-[17px]">
            <strong className="font-semibold">Sai già cosa ti serve?</strong> Scegli giorno e ora: il prezzo te lo confermiamo
            all&apos;accettazione.
          </p>
          <Link href="/prenota" className="btn btn-linea mt-4 w-full sm:w-auto">
            Prenota il tagliando
          </Link>
        </div>

        <h3 className="t-largo mt-20 text-[clamp(28px,3.4vw,40px)] lg:mt-28">Vale per ogni lavoro</h3>
        <dl className="mt-5 grid gap-x-10 border-t-[3px] border-gomma md:grid-cols-2">
          {MESTIERE.map((m) => (
            <div key={m.voce} className="border-b border-[var(--filo)] py-5">
              <dt className="text-[19px] font-bold">{m.voce}</dt>
              <dd className="mt-1 max-w-[58ch] text-[16px] text-grafite">{m.testo}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
