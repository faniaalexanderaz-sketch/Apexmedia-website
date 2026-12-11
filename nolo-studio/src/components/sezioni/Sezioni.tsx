import Image from "next/image";
import Link from "next/link";
import Logo from "../Logo";
import Titolo from "../Titolo";
import { BottonePrenota } from "../Prenota";
import { BottoneWhatsApp } from "../WhatsApp";
import { ContoGrande, PallinoPosti } from "../Barre";
import { testoPosti } from "@/lib/posti";
import BottoneCookie from "../BottoneCookie";
import { CHI, CHIUSURA } from "@/lib/offerta";
import { SITO } from "@/lib/sito";

function Intestazione({ occhiello, children, centro = false }: { occhiello: string; children: React.ReactNode; centro?: boolean }) {
  return (
    <div className={centro ? "flex flex-col items-center text-center" : ""}>
      <p className={`etichetta ${centro ? "" : "sinistra"}`}>{occhiello}</p>
      <div className="mt-5">{children}</div>
    </div>
  );
}

// ---------- F) Chi c'è dietro ----------
export function Chi() {
  return (
    <section id="chi" className="sezione pigra" aria-labelledby="chi-t">
      <div className="wrap grid gap-12 md:grid-cols-[0.8fr_1fr] md:items-center md:gap-20">
        <div className="riquadro-rosso relative grid aspect-[4/5] place-items-center overflow-hidden" data-sale>
          {CHI.foto ? (
            <Image src={CHI.foto} alt="Alex, fondatore di Nolo Studio" fill sizes="(min-width: 768px) 480px, 92vw" className="object-cover" />
          ) : (
            <>
              <div className="bagliore inset-[15%] opacity-80 motion-safe:animate-[respiro_4s_ease-in-out_infinite]" />
              <Logo className="logo-vivo relative w-[70%]" id="argento-chi" />
            </>
          )}
        </div>
        <div>
          <Intestazione occhiello={CHI.occhiello}>
            <Titolo
              id="chi-t"
              righe={[
                { t: "Una persona" },
                { t: "che risponde.", rosso: "risponde", corsivo: true },
                { t: "Una squadra", larga: true },
                { t: "che lavora.", larga: true },
              ]}
              className="text-[clamp(42px,10vw,92px)]"
            />
          </Intestazione>
          <div className="mt-8 flex flex-col gap-4 text-[18px] leading-relaxed text-cenere" data-sale>
            {CHI.testo.map((t) => (
              <p key={t}>{t}</p>
            ))}
            <p>
              <b className="text-white">Nolo Studio è un progetto di </b>
              <a href={CHI.apex.url} target="_blank" rel="noopener" className="rosso font-bold underline underline-offset-4">
                {CHI.apex.nome}
              </a>
              .
            </p>
          </div>
          <div className="mt-8" data-sale>
            <BottoneWhatsApp origine="chi" testo={CHI.whatsapp} principale className="w-full !whitespace-normal sm:w-auto" messaggio="Ciao Alex, ti scrivo dal sito di Nolo Studio: " />
          </div>
        </div>
      </div>
    </section>
  );
}

// ---------- H) Chiusura ----------
export function Chiusura() {
  return (
    <section id="chiusura" className="pigra relative overflow-hidden pb-24 pt-28 md:pb-36 md:pt-40" aria-labelledby="chiusura-t">
      <Image
        src="/img/grafico.webp"
        alt=""
        fill
        sizes="100vw"
        className="object-cover object-right opacity-45 [mask-image:linear-gradient(180deg,transparent,#000_30%,#000_70%,transparent)]"
      />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_30%_50%,rgb(6_4_5/0.9),rgb(6_4_5/0.4)_70%)]" />
      <div className="bagliore left-1/2 top-1/2 h-[520px] w-[900px] max-w-[150vw] -translate-x-1/2 -translate-y-1/2 opacity-50" />
      <div className="wrap relative flex flex-col items-center text-center">
        <Titolo id="chiusura-t" righe={CHIUSURA.titolo} className="text-[clamp(48px,13vw,170px)]" />
        <p className="mt-6 text-[19px] text-cenere md:text-[22px]" data-sale>
          {CHIUSURA.sotto}
        </p>
        <div className="mt-10 w-full" data-sale>
          <p className="text-[12px] font-bold uppercase tracking-[0.25em] text-cenere">{CHIUSURA.scade}</p>
          <ContoGrande className="mt-4" />
        </div>
        <div className="mt-10" data-sale>
          <p className="text-[12px] font-bold uppercase tracking-[0.25em] text-cenere">{CHIUSURA.posti}</p>
          <PallinoPosti className="mt-4" />
          <p className="mt-3 text-[16px] font-bold">{testoPosti()}</p>
        </div>
        <div className="mt-10 flex w-full max-w-[560px] flex-col gap-3" data-sale>
          <BottonePrenota origine="chiusura" className="pulsa w-full !min-h-[76px] !text-[21px]" />
          <BottoneWhatsApp origine="chiusura" className="w-full" />
        </div>
      </div>
    </section>
  );
}

// ---------- I) Piè di pagina ----------
export function PiePagina() {
  return (
    <footer className="pigra relative border-t border-white/8 pb-28 pt-16 md:pb-12">
      <div className="wrap grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Logo className="w-[180px]" id="argento-piede" />
          <p className="mt-3 text-[12px] font-bold uppercase tracking-[0.3em] text-rosso">Siti web | Landing page | App</p>
          <p className="mt-6 max-w-[40ch] text-[15px] text-cenere">
            Nolo Studio è un progetto di{" "}
            <a href="https://infoapex.eu" target="_blank" rel="noopener" className="text-white underline underline-offset-4">
              Apex Media
            </a>
            . Ricevute per prestazione occasionale, prezzi finali.
          </p>
        </div>
        <nav aria-label="Contatti" className="flex flex-col gap-3 text-[15px]">
          <p className="text-[12px] font-bold uppercase tracking-[0.25em] text-cenere">Contatti</p>
          <BottoneWhatsApp origine="footer" testo="WhatsApp" className="!min-h-12 self-start !px-5 !text-[15px]" />
          {SITO.instagram && (
            <a href={SITO.instagram} target="_blank" rel="noopener" className="underline-offset-4 hover:underline">
              Instagram
            </a>
          )}
          {SITO.email && (
            <a href={`mailto:${SITO.email}`} className="underline-offset-4 hover:underline">
              {SITO.email}
            </a>
          )}
        </nav>
        <nav aria-label="Note legali" className="flex flex-col gap-3 text-[15px]">
          <p className="text-[12px] font-bold uppercase tracking-[0.25em] text-cenere">Legale</p>
          <Link href="/privacy" className="underline-offset-4 hover:underline">
            Privacy
          </Link>
          <Link href="/cookie" className="underline-offset-4 hover:underline">
            Cookie
          </Link>
          <Link href="/condizioni" className="underline-offset-4 hover:underline">
            Condizioni
          </Link>
          <BottoneCookie />
        </nav>
      </div>
      <p className="wrap mt-12 text-[13px] text-cenere">© {new Date().getFullYear()} Nolo Studio</p>
    </footer>
  );
}
