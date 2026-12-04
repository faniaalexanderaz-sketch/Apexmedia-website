import Link from "next/link";
import { EVENTI } from "@/lib/drop";
import { SITE, whatsappLink } from "@/lib/site";

// Gli eventi del negozio. L'ultimo è in evidenza come una locandina; quando ce n'è uno nuovo
// basta aggiungerlo in cima a EVENTI (lib/drop.ts).
export function Drop() {
  const [ultimo, ...precedenti] = EVENTI;

  return (
    <section id="eventi" aria-labelledby="eventi-titolo" className="su-verde scroll-mt-24 bg-verde text-crema">
      {/* la carta da parati del negozio: una fascia, non uno sfondo */}
      <div aria-hidden="true" className="carta-da-parati h-16 md:h-24" />

      <div className="pagina grid gap-x-10 gap-y-10 py-12 md:py-20 lg:grid-cols-12">
        <div className="self-center lg:col-span-5">
          <p className="occhiello text-ocra">Eventi in negozio</p>
          <h2 id="eventi-titolo" className="titolo mt-4 text-[2.75rem] leading-[0.98] md:text-6xl">
            Ogni tanto, CORNER <span className="corsivo text-rosa">cambia vetrina.</span>
          </h2>
          <p className="mt-6 max-w-[42ch] text-[0.9375rem] leading-relaxed text-crema/85">
            Un marchio, un tema, capi che arrivano solo per quei giorni. Gli eventi si annunciano qui e su Instagram: chi si
            iscrive lo sa per primo, anche se abita lontano da via Modena.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-6">
            <a
              href={whatsappLink("Ciao Corner, avvisatemi quando c'è il prossimo evento in negozio.")}
              target="_blank"
              rel="noopener noreferrer"
              className="bottone bottone-crema"
            >
              Avvisami del prossimo evento
              <span aria-hidden="true">→</span>
            </a>
            <a
              href={SITE.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="link-riga inline-flex min-h-11 items-center text-sm font-semibold"
            >
              Seguici su Instagram
            </a>
          </div>
        </div>

        <div className="lg:col-span-7">
          {/* la locandina */}
          <article className="relative overflow-hidden bg-crema text-verde">
            <div aria-hidden="true" className="carta-da-parati h-10 md:h-14" />
            <div className="px-6 pb-7 pt-6 md:px-10 md:pb-10 md:pt-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="occhiello text-marrone">{ultimo.etichetta}</p>
                <p className="pillola-piccola border-linea-forte text-marrone">{ultimo.date}</p>
              </div>
              <h3 className="mt-5 leading-[0.9]">
                <span className="titolo block text-[2.75rem] uppercase tracking-[0.01em] text-terracotta xs:text-[3.25rem] md:text-[4.5rem]">
                  {ultimo.titolo[0]}
                </span>
                <span className="block font-sans text-[3rem] font-extrabold tracking-[-0.03em] xs:text-[3.5rem] md:text-[5rem]">
                  {ultimo.titolo[1]}
                </span>
                <span className="titolo block text-[2.75rem] uppercase tracking-[0.01em] text-terracotta xs:text-[3.25rem] md:text-[4.5rem]">
                  {ultimo.titolo[2]}
                </span>
              </h3>
              <p className="mt-5 max-w-[46ch] text-[0.9375rem] leading-relaxed text-marrone">{ultimo.testo}</p>
              <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-linea pt-5">
                <Link href={ultimo.link.href} className="bottone bottone-pieno">
                  {ultimo.link.label}
                  <span aria-hidden="true">→</span>
                </Link>
                <span className="text-xs text-marrone">via Modena 15, Alessandria</span>
              </div>
            </div>
          </article>

          {precedenti.length > 0 ? (
            <ul className="mt-4 border-t border-linea-chiara">
              {precedenti.map((e) => (
                <li key={e.titolo.join(" ")} className="flex justify-between gap-4 border-b border-linea-chiara py-3 text-sm">
                  <span>{e.titolo.join(" ")}</span>
                  <span className="text-crema/70">{e.date}</span>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </div>
    </section>
  );
}
