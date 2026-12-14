import Image from "next/image";
import { SITO, garanzie, linkTel } from "@/config/site";
import { Button } from "@/components/ui/Button";
import { MarchioOlivetti } from "@/components/brand/MarchioOlivetti";
import { BottoneRichiamami } from "@/components/ui/BottoneRichiamami";
import { PhoneLink } from "@/components/ui/PhoneLink";
import { datiTitolare } from "@/lib/datiTitolare";

export async function Hero() {
  const voci = garanzie();
  const { testi } = await datiTitolare();
  return (
    <section className="hero pt-8 md:pt-12" aria-labelledby="titolo-hero">
      {/* Sfondo: calcolatrici e registratori Olivetti (Nano Banana Pro), chiaro e semitrasparente */}
      <div className="hero-scena" aria-hidden="true">
        <Image src="/foto/sfondo-home-telefono.jpg" alt="" fill sizes="(max-width: 1023px) 100vw, 1px" priority className="lg:hidden" />
        <Image src="/foto/sfondo-home-computer.jpg" alt="" fill sizes="(min-width: 1024px) 60vw, 1px" priority className="max-lg:hidden" />
      </div>
      <div className="contenitore relative">
        {/* Testo a sinistra; le macchine Olivetti si vedono nello sfondo */}
        <div className="hero-sfondo griglia items-start gap-y-12">
          <div className="relative col-span-12 lg:col-span-7 xl:col-span-8">
            {/* Targa da concessionario: il marchio Olivetti ufficiale si vede subito */}
            <p className="hero-partner entra-subito" aria-label={SITO.rapportoOlivetti}>
              <MarchioOlivetti altezza={28} className="hero-partner-marchio" />
              <span className="hero-partner-testo" aria-hidden="true">
                {SITO.rapportoOlivetti.replace(/\s*Olivetti$/i, "")}
              </span>
            </p>

            <p className="sopratitolo entra-subito mt-7 md:mt-8">
              {SITO.citta} · dal {SITO.dal}
            </p>

            {/* Il titolo dice chi siamo e cosa facciamo (è anche quello che legge Google) */}
            <h1 id="titolo-hero" className="titolo-hero entra-subito mt-6 md:mt-8">
              <span className="hero-marca">{SITO.nome}</span> <span className="block">Assistenza</span> <span className="block">registratori</span>{" "}
              <span className="block">di cassa.</span>
            </h1>

            <div className="entra-subito ritardo">
              {/* La promessa: resta subito sotto il titolo, prima del pulsante */}
              <p className="hero-gancio mt-7 md:mt-9">{testi.gancio}</p>
              <p className="testo-grande misura mt-4">{testi.descrizione}</p>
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
                <a href="#richiamami" className="link tocco self-start text-[16px] font-medium lg:!hidden">
                  Oppure ti richiamiamo noi
                </a>
              </div>
            </div>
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
              <span>{v}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
