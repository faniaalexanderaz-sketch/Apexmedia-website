import Image from "next/image";
import { SITO, garanzie, linkTel } from "@/config/site";
import { Button } from "@/components/ui/Button";
import { MarchioOlivetti } from "@/components/brand/MarchioOlivetti";
import { BottoneRichiamami } from "@/components/ui/BottoneRichiamami";
import { PhoneLink } from "@/components/ui/PhoneLink";
import { Foto } from "@/components/ui/Foto";

export function Hero() {
  const voci = garanzie();
  return (
    <section className="hero pt-8 md:pt-12" aria-labelledby="titolo-hero">
      <div className="contenitore">
        {/* Su computer: testo a sinistra, foto a destra. Sul telefono tutto in colonna, foto per ultima. */}
        <div className="hero-sfondo griglia items-start gap-y-12">
          {/* Solo sul telefono: foto a tutto schermo dietro il testo, con un lento movimento */}
          <div className="hero-sfondo-foto lg:hidden" aria-hidden="true">
            <Image src="/foto/hero-telefono.jpg" alt="" fill sizes="(max-width: 1023px) 100vw, 1px" priority />
          </div>
          <div className="relative col-span-12 lg:col-span-7 xl:col-span-8">
            <p className="sopratitolo entra-subito">
              {SITO.citta} · dal {SITO.dal}
            </p>

            {/* Il titolo dice chi siamo e cosa facciamo (è anche quello che legge Google) */}
            <h1 id="titolo-hero" className="titolo-hero entra-subito mt-6 md:mt-8">
              <span className="hero-marca">{SITO.nome}</span> <span className="block">Assistenza</span> <span className="block">registratori</span>{" "}
              <span className="block">di cassa.</span>
            </h1>

            <div className="entra-subito ritardo">
              {/* La promessa: resta subito sotto il titolo, prima del pulsante */}
              <p className="hero-gancio mt-7 md:mt-9">Cassa ferma? Ti richiamiamo noi.</p>
              <p className="testo-grande misura mt-4">
                Vendita, assistenza e manutenzione di registratori di cassa telematici e stampanti Olivetti. Un riferimento in città, con
                una persona che risponde.
              </p>
              <div className="mt-8 flex flex-col gap-x-7 gap-y-4 sm:flex-row sm:items-center">
                {/* Telefono: si chiama con un tocco. Computer: si lascia il numero. */}
                <Button
                  href={linkTel()}
                  freccia
                  evento="click_tel"
                  datiEvento={{ origine: "hero", modo: "chiamata" }}
                  className="w-full lg:!hidden"
                >
                  Chiamaci
                </Button>
                <BottoneRichiamami freccia className="max-lg:!hidden" />
                <p className="text-[16px] text-[color:var(--testo-2)] max-lg:hidden">
                  Oppure chiama il{" "}
                  <PhoneLink origine="hero" className="link !inline-flex font-medium text-[17px] text-[color:var(--testo)]" />
                </p>
                <a href="#richiamami" className="link tocco self-start text-[16px] font-medium lg:hidden">
                  Oppure ti richiamiamo noi
                </a>
              </div>
            </div>
          </div>

          <div className="col-span-12 max-lg:hidden lg:col-span-5 lg:col-start-8 lg:pt-12 xl:col-span-4 xl:col-start-9">
            <Foto
              foto="hero"
              alt="Un registratore di cassa telematico su un banco in legno"
              sizes="(min-width: 1280px) 30vw, (min-width: 1024px) 40vw, 100vw"
              priority
              proporzione="4 / 5"
              didascalia="Immagine illustrativa: da sostituire con la foto del banco"
              className="max-lg:[&_.foto]:!aspect-[4/3.6]"
            />
          </div>
        </div>

        {/* Garanzie: testo semplice separato da linee sottili, niente card */}
        <ul className="mt-14 grid border-y border-[var(--linea)] md:mt-20 md:grid-cols-3">
          {voci.map((v, i) => (
            <li
              key={v}
              className={`flex min-h-[72px] items-center gap-4 py-5 text-[16px] font-medium md:px-7 md:first:pl-0 ${
                i > 0 ? "border-t border-[var(--linea)] md:border-l md:border-t-0" : ""
              }`}
            >
              {i === 0 && <MarchioOlivetti altezza={22} />}
              <span>{v}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
