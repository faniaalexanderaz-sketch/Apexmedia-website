import Image from "next/image";
import Link from "next/link";
import { whatsappLink } from "@/lib/site";

// Le tre parole del biglietto da visita: "un mix unico di ricerca, passione e stile".
// Ogni parola porta in un posto preciso del negozio.
const PAROLE = [
  {
    numero: "01",
    parola: "Ricerca",
    testo: "Ogni capo scelto uno per uno: Barbour, Sergio Tacchini, Sundek, SKFK e la nostra selezione. Niente che trovi ovunque.",
    foto: "/products/maglione-jacquard-1.jpg",
    alt: "Maglione jacquard bordeaux SKFK piegato sul banco di CORNER, con il cartellino del marchio",
    link: { href: "/shop", label: "Sfoglia il catalogo", esterno: false },
  },
  {
    numero: "02",
    parola: "Passione",
    testo: "Denim grezzo da rodare, lana vera, tele pesanti. Capi fatti per durare anni, e si vede dal primo giorno.",
    foto: "/products/giubbino-denim-1.jpg",
    alt: "Giubbino in denim grezzo Sundek appeso nel negozio, con l'etichetta in cuoio",
    link: { href: "/shop?categoria=denim", label: "Vedi il denim", esterno: false },
  },
  {
    numero: "03",
    parola: "Stile",
    testo: "Il look lo costruiamo con te. Scrivici su WhatsApp: ti consigliamo taglia e abbinamenti, come al banco.",
    foto: "/products/parka-sabbia-1.jpg",
    alt: "Manichino da CORNER con parka sabbia, maglia verde bosco, berretto bordeaux e collana di perle",
    link: { href: whatsappLink("Ciao Corner, mi aiutate a scegliere un look?"), label: "Chiedi un consiglio", esterno: true },
  },
] as const;

export function Metodo() {
  return (
    <section aria-labelledby="metodo-titolo" className="border-b border-linea">
      <div className="pagina py-12 md:py-20">
        <div className="grid gap-x-8 gap-y-4 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="occhiello text-marrone">Il metodo CORNER</p>
            <h2 id="metodo-titolo" className="titolo mt-3 text-[2.5rem] [text-wrap:balance] md:text-6xl">
              Ricerca, passione <span className="corsivo">e</span> stile.
            </h2>
          </div>
          <p className="max-w-[44ch] text-[0.9375rem] leading-relaxed text-marrone lg:col-span-5">
            Sono le tre parole sul nostro biglietto da visita. Qui diventano tre modi di entrare in negozio, anche da lontano.
          </p>
        </div>

        <ol className="mt-10 grid border-l border-t border-linea md:grid-cols-3">
          {PAROLE.map((p) => (
            <li key={p.parola} className="flex flex-col border-b border-r border-linea bg-carta">
              <div className="relative aspect-[4/3] overflow-hidden bg-ombra md:aspect-[4/5]">
                <Image src={p.foto} alt={p.alt} fill sizes="(min-width: 768px) 32vw, 100vw" className="object-cover" />
                <span className="cifre absolute left-0 top-0 bg-verde px-2.5 py-1.5 text-xs font-semibold tracking-wide text-crema">
                  {p.numero}
                </span>
              </div>
              <div className="flex flex-1 flex-col px-5 pb-6 pt-5 md:px-6">
                <h3 className="titolo text-[2.25rem] md:text-[2.75rem]">{p.parola}</h3>
                <p className="mt-2 text-[0.9375rem] leading-relaxed text-marrone">{p.testo}</p>
                {p.link.esterno ? (
                  <a
                    href={p.link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link-riga mt-auto inline-flex min-h-11 items-center self-start pt-4 text-sm font-semibold"
                  >
                    {p.link.label} →
                  </a>
                ) : (
                  <Link
                    href={p.link.href}
                    className="link-riga mt-auto inline-flex min-h-11 items-center self-start pt-4 text-sm font-semibold"
                  >
                    {p.link.label} →
                  </Link>
                )}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
