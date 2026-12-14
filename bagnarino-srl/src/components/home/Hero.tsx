import Image from "next/image";
import type { Contenuti } from "@/lib/contenuti";
import { fotoEsterna } from "@/components/ui/Foto";
import { Button } from "@/components/ui/Button";
import { MarchioOlivetti } from "@/components/brand/MarchioOlivetti";
import { BottoneRichiamami } from "@/components/ui/BottoneRichiamami";
import { PhoneLink } from "@/components/ui/PhoneLink";

export function Hero({ c }: { c: Contenuti }) {
  const dicitura = c.t("tutte.olivetti.dicitura");
  // Garanzie sotto il titolo: rapporto con Olivetti, negozio, apertura
  const voci = [dicitura, c.t("home.apertura.garanzia-negozio"), c.comune.apertura];
  const sfondoTelefono = c.foto("home.apertura.sfondo-telefono");
  const sfondoComputer = c.foto("home.apertura.sfondo-computer");
  return (
    <section id="apertura" className="hero pt-8 md:pt-12" aria-labelledby="titolo-hero">
      {/* Sfondo: calcolatrici e registratori Olivetti (Nano Banana Pro), chiaro e semitrasparente */}
      <div className="hero-scena" aria-hidden="true">
        <Image src={sfondoTelefono.url} alt="" fill unoptimized={fotoEsterna(sfondoTelefono.url)} sizes="(max-width: 1023px) 100vw, 1px" priority className="lg:hidden" />
        <Image src={sfondoComputer.url} alt="" fill unoptimized={fotoEsterna(sfondoComputer.url)} sizes="(min-width: 1024px) 100vw, 1px" priority className="max-lg:hidden" />
      </div>
      <div className="contenitore relative">
        {/* Testo a sinistra; le macchine Olivetti si vedono nello sfondo */}
        <div className="hero-sfondo griglia items-start gap-y-12">
          <div className="relative col-span-12 lg:col-span-7 xl:col-span-8">
            {/* Targa da concessionario: il marchio Olivetti ufficiale si vede subito */}
            <p className="hero-partner entra-subito" aria-label={dicitura}>
              <MarchioOlivetti altezza={28} className="hero-partner-marchio" />
              <span className="hero-partner-testo" aria-hidden="true">
                {dicitura.replace(/\s*Olivetti$/i, "")}
              </span>
            </p>

            <p className="sopratitolo entra-subito mt-7 md:mt-8">
              {c.t("home.apertura.sopra")}
            </p>

            {/* Il titolo dice chi siamo e cosa facciamo (è anche quello che legge Google) */}
            <h1 id="titolo-hero" className="titolo-hero entra-subito mt-6 md:mt-8">
              <span className="hero-marca">{c.t("home.apertura.marca")}</span>
              {c.righe("home.apertura.titolo").map((riga, i) => [
                " ",
                <span key={i} className="block">
                  {riga}
                </span>,
              ])}
            </h1>

            <div className="entra-subito ritardo">
              {/* La promessa: resta subito sotto il titolo, prima del pulsante */}
              <p className="hero-gancio mt-7 md:mt-9">{c.t("home.apertura.gancio")}</p>
              <p className="testo-grande misura mt-4">{c.t("home.apertura.descrizione")}</p>
              <div className="mt-8 flex flex-col gap-x-7 gap-y-4 sm:flex-row sm:items-center">
                {/* Telefono: si chiama con un tocco. Computer: si lascia il numero. */}
                <Button
                  href={c.linkTel()}
                  freccia
                  evento="click_tel"
                  datiEvento={{ origine: "hero", modo: "chiamata" }}
                  className="w-full lg:!hidden"
                >
                  {c.t("home.apertura.chiamaci")}
                </Button>
                <BottoneRichiamami freccia className="max-lg:!hidden">
                  {c.t("home.apertura.richiamami")}
                </BottoneRichiamami>
                <p className="text-[16px] text-[color:var(--testo-2)] max-lg:hidden">
                  {c.t("home.apertura.oppure-chiama")}{" "}
                  <PhoneLink origine="hero" className="link !inline-flex font-medium text-[17px] text-[color:var(--testo)]" />
                </p>
                <a href="#richiamami" className="link tocco self-start text-[16px] font-medium lg:!hidden">
                  {c.t("home.apertura.oppure-richiamiamo")}
                </a>
              </div>
            </div>
          </div>

        </div>

        {/* Garanzie: testo semplice separato da linee sottili, niente card */}
        <ul className="mt-14 grid border-y border-[var(--linea)] md:mt-20 md:grid-cols-3">
          {voci.map((v, i) => (
            <li
              key={i}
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
