import Image from "next/image";
import Link from "next/link";
import Logo from "../Logo";
import Titolo from "../Titolo";
import { BottonePrenota } from "../Prenota";
import { BottoneWhatsApp } from "../WhatsApp";
import { Posti } from "../Barre";
import { Spunta } from "./Pacchetti";
import BottoneCookie from "../BottoneCookie";
import { CHI, CHIUSURA, CONFRONTO, FAQ, LAVORI, PASSI, PROBLEMA } from "@/lib/offerta";
import { SITO } from "@/lib/sito";

function Intestazione({ occhiello, children, centro = false }: { occhiello: string; children: React.ReactNode; centro?: boolean }) {
  return (
    <div className={centro ? "flex flex-col items-center text-center" : ""}>
      <p className={`etichetta ${centro ? "" : "sinistra"}`}>{occhiello}</p>
      <div className="mt-5">{children}</div>
    </div>
  );
}

// ---------- A) Il problema ----------
export function Problema() {
  return (
    <section className="sezione" aria-labelledby="problema-t">
      <div className="bagliore left-[-30%] top-[20%] h-[420px] w-[420px] opacity-40" />
      <div className="wrap relative grid gap-12 md:grid-cols-[1.3fr_1fr] md:items-end md:gap-20">
        <Intestazione occhiello={PROBLEMA.occhiello}>
          <Titolo
            id="problema-t"
            righe={[
              { t: "Un sito fatto bene" },
              { t: "costa 2.000-3.000 €", rosso: "2.000-3.000 €", larga: true },
              { t: "subito.", corsivo: true },
            ]}
            className="text-[clamp(44px,11.4vw,112px)] md:text-[clamp(56px,6.2vw,100px)]"
          />
          <p className="mt-6 max-w-[34ch] text-[20px] leading-snug text-cenere md:text-[24px]" data-sale>
            {PROBLEMA.sotto}
          </p>
        </Intestazione>
        <ul className="flex flex-col divide-y divide-white/10 border-y border-white/10">
          {PROBLEMA.punti.map((p) => (
            <li key={p.t} className="flex gap-5 py-6" data-sale>
              <span className="mt-1 grid h-8 w-8 flex-none place-items-center rounded-full border border-rosso/70 text-rosso shadow-[0_0_14px_rgb(226_59_51/0.35)]" aria-hidden="true">
                <svg viewBox="0 0 20 20" width="14" height="14">
                  <path d="M5 5l10 10M15 5 5 15" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
                </svg>
              </span>
              <span>
                <span className="block text-[19px] font-bold">{p.t}</span>
                <span className="mt-1 block text-cenere">{p.d}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

// ---------- C) Come funziona ----------
export function ComeFunziona() {
  return (
    <section id="come-funziona" className="sezione overflow-hidden" aria-labelledby="passi-t">
      <div className="wrap relative grid gap-14 md:grid-cols-[1fr_0.8fr] md:items-center md:gap-20">
        <div>
          <Intestazione occhiello="Come funziona">
            <Titolo
              id="passi-t"
              righe={[{ t: "Quattro passi." }, { t: "Zero pensieri.", rosso: "Zero pensieri.", larga: true }]}
              className="text-[clamp(44px,11vw,104px)]"
            />
          </Intestazione>
          <ol className="mt-12 flex flex-col gap-8">
            {PASSI.map((p, i) => (
              <li key={p.t} className="grid grid-cols-[auto_1fr] items-start gap-5 md:gap-8" data-sale>
                <span className="titolo largo rosso text-[64px] leading-[0.8] md:text-[88px]">{i + 1}</span>
                <span className="border-t border-white/10 pt-3">
                  <span className="block text-[21px] font-bold md:text-[24px]">{p.t}</span>
                  <span className="mt-1 block text-cenere">{p.d}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>
        <div className="relative mx-auto w-full max-w-[440px]" data-sale>
          <div className="bagliore inset-[-10%] opacity-70" />
          <Image
            src="/img/telefono.webp"
            alt="Un telefono in mano con il sito di Nolo Studio aperto"
            width={908}
            height={1136}
            sizes="(min-width: 768px) 440px, 92vw"
            className="relative h-auto w-full rounded-[28px] [mask-image:linear-gradient(180deg,#000_75%,transparent)]"
          />
        </div>
      </div>
    </section>
  );
}

// ---------- D) Lavori ----------
export function Lavori() {
  return (
    <section id="lavori" className="sezione overflow-hidden" aria-labelledby="lavori-t">
      <div className="wrap">
        <Intestazione occhiello="Lavori">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <Titolo
              id="lavori-t"
              righe={[{ t: "Siti veri." }, { t: "Attività vere.", rosso: "vere", larga: true }]}
              className="text-[clamp(44px,11vw,104px)]"
            />
            <p className="max-w-[36ch] text-cenere" data-sale>
              Alcuni dei siti che ho fatto. Scorri: sono tutti online o in consegna.
            </p>
          </div>
        </Intestazione>
      </div>
      <ul className="scorri mt-12 gap-5 px-[max(16px,calc((100vw-var(--wrap))/2))] pb-4 md:gap-8" aria-label="Lavori">
        {LAVORI.map((l) => (
          <li key={l.id} className="w-[86vw] max-w-[620px] md:w-[620px]" data-sale>
            <div className="relative pb-6 pr-[16%]">
              <div className="portatile">
                <div className="portatile-schermo">
                  <div>
                    <Image
                      src={`/lavori/${l.id}-desk.webp`}
                      alt={`Il sito di ${l.nome} su computer`}
                      fill
                      sizes="(min-width: 768px) 520px, 72vw"
                      className="object-cover object-top"
                      loading="lazy"
                    />
                  </div>
                </div>
                <div className="portatile-base" />
              </div>
              <div className="telefono absolute bottom-0 right-0 w-[24%]">
                <div>
                  <Image src={`/lavori/${l.id}-mob.webp`} alt={`Il sito di ${l.nome} su telefono`} fill sizes="150px" className="object-cover object-top" />
                </div>
              </div>
            </div>
            <div className="mt-5 flex items-baseline justify-between gap-4 border-t border-white/10 pt-4">
              <div>
                <p className="text-[20px] font-bold">{l.nome}</p>
                <p className="text-[13px] font-bold uppercase tracking-[0.2em] text-rosso">{l.tipo}</p>
              </div>
              {l.url && (
                <a href={l.url} target="_blank" rel="noopener" className="text-[15px] text-cenere underline underline-offset-4">
                  Apri il sito
                </a>
              )}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

// ---------- E) Confronto ----------
function Valore({ v, nostro = false }: { v: string | boolean; nostro?: boolean }) {
  if (v === true) return <Spunta className={nostro ? "!mt-0 h-6 w-6" : "!mt-0 !text-white/60 !drop-shadow-none"} />;
  if (v === false)
    return (
      <span className="text-white/35" aria-label="No">
        —
      </span>
    );
  return <span className={nostro ? "font-bold text-white" : "text-cenere"}>{v}</span>;
}

export function Confronto() {
  const ultima = CONFRONTO.colonne.length - 1;
  return (
    <section id="confronto" className="sezione" aria-labelledby="confronto-t">
      <div className="wrap">
        <Intestazione occhiello="Confronto" centro>
          <Titolo
            id="confronto-t"
            righe={[{ t: "Stesso sito." }, { t: "Altro modo", larga: true }, { t: "di pagarlo.", rosso: "pagarlo", corsivo: true }]}
            className="text-[clamp(44px,11vw,104px)]"
          />
        </Intestazione>

        {/* Computer: tabella vera con la colonna Nolo evidenziata */}
        <div className="relative mt-16 hidden md:block" data-sale>
          <table className="w-full table-fixed border-separate border-spacing-0 text-left">
            <caption className="sr-only">Confronto tra agenzia, freelance, fai-da-te e Nolo Studio</caption>
            <thead>
              <tr>
                <th className="w-[24%]" />
                {CONFRONTO.colonne.map((c, i) => (
                  <th
                    key={c}
                    scope="col"
                    className={`px-5 pb-5 pt-6 text-[14px] font-bold uppercase tracking-[0.15em] ${
                      i === ultima ? "rounded-t-[24px] border-x border-t border-rosso/80 bg-rosso/[0.08] text-rosso shadow-[0_-10px_40px_-10px_rgb(226_59_51/0.5)]" : "text-cenere"
                    }`}
                  >
                    {c}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {CONFRONTO.righe.map((r, ri) => (
                <tr key={r.voce}>
                  <th scope="row" className="border-t border-white/10 py-5 pr-4 text-[17px] font-bold">
                    {r.voce}
                  </th>
                  {r.valori.map((v, i) => (
                    <td
                      key={i}
                      className={`border-t px-5 py-5 text-[16px] ${
                        i === ultima
                          ? `border-x border-rosso/80 border-t-rosso/20 bg-rosso/[0.08] ${ri === CONFRONTO.righe.length - 1 ? "rounded-b-[24px] border-b" : ""}`
                          : "border-white/10"
                      }`}
                    >
                      <Valore v={v} nostro={i === ultima} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Telefono: una riga per voce, Nolo in evidenza e gli altri sotto */}
        <ul className="mt-12 flex flex-col gap-3 md:hidden">
          {CONFRONTO.righe.map((r) => (
            <li key={r.voce} className="riquadro p-5" data-sale>
              <div className="flex items-center justify-between gap-4">
                <span className="text-[17px] font-bold">{r.voce}</span>
                <span className="flex items-center gap-2 rounded-full border border-rosso/70 bg-rosso/10 px-3 py-1.5 text-[14px]">
                  <span className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-rosso">Nolo</span>
                  <Valore v={r.valori[ultima]} nostro />
                </span>
              </div>
              <dl className="mt-3 grid grid-cols-3 gap-2 border-t border-white/8 pt-3 text-[13px]">
                {CONFRONTO.colonne.slice(0, ultima).map((c, i) => (
                  <div key={c}>
                    <dt className="text-[10px] font-bold uppercase tracking-[0.12em] text-white/50">{c}</dt>
                    <dd className="mt-1 leading-snug">
                      <Valore v={r.valori[i]} />
                    </dd>
                  </div>
                ))}
              </dl>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

// ---------- F) Chi c'è dietro ----------
export function Chi() {
  return (
    <section id="chi" className="sezione" aria-labelledby="chi-t">
      <div className="wrap grid gap-12 md:grid-cols-[0.8fr_1fr] md:items-center md:gap-20">
        <div className="riquadro-rosso relative grid aspect-[4/5] place-items-center overflow-hidden" data-sale>
          {CHI.foto ? (
            <Image src={CHI.foto} alt="Alex, fondatore di Nolo Studio" fill sizes="(min-width: 768px) 480px, 92vw" className="object-cover" />
          ) : (
            <>
              <div className="bagliore inset-[15%] opacity-80" />
              <Logo className="relative w-[70%]" id="argento-chi" />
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
            <BottoneWhatsApp origine="chi" />
          </div>
        </div>
      </div>
    </section>
  );
}

// ---------- G) Domande ----------
export function Domande() {
  return (
    <section id="domande" className="sezione" aria-labelledby="domande-t">
      <div className="wrap grid gap-12 md:grid-cols-[0.8fr_1.2fr] md:gap-20">
        <div className="md:sticky md:top-[calc(var(--barra)+40px)] md:self-start">
          <Intestazione occhiello="Domande">
            <Titolo
              id="domande-t"
              righe={[{ t: "Le cose" }, { t: "che mi chiedono", larga: true }, { t: "tutti.", rosso: "tutti", corsivo: true }]}
              className="text-[clamp(42px,10vw,92px)]"
            />
          </Intestazione>
        </div>
        <div className="border-t border-white/10">
          {FAQ.map((f) => (
            <details key={f.d} className="group border-b border-white/10" data-sale>
              <summary className="flex min-h-[72px] items-center justify-between gap-6 py-5 text-[19px] font-bold md:text-[21px]">
                {f.d}
                <span className="piu grid h-9 w-9 flex-none place-items-center rounded-full border border-rosso/70 text-rosso" aria-hidden="true">
                  <svg viewBox="0 0 20 20" width="14" height="14">
                    <path d="M10 3v14M3 10h14" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
                  </svg>
                </span>
              </summary>
              <p className="max-w-[60ch] pb-6 text-[17px] leading-relaxed text-cenere">{f.r}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

// ---------- H) Chiusura ----------
export function Chiusura() {
  return (
    <section id="chiusura" className="relative overflow-hidden pb-24 pt-28 md:pb-36 md:pt-40" aria-labelledby="chiusura-t">
      <Image
        src="/img/grafico.webp"
        alt=""
        fill
        sizes="100vw"
        className="object-cover object-right opacity-45 [mask-image:linear-gradient(180deg,transparent,#000_30%,#000_70%,transparent)]"
      />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_30%_50%,rgb(6_4_5/0.9),rgb(6_4_5/0.4)_70%)]" />
      <div className="wrap relative flex flex-col items-center text-center">
        <Titolo id="chiusura-t" righe={CHIUSURA.titolo} className="text-[clamp(56px,15vw,190px)]" />
        <div className="mt-10" data-sale>
          <Posti className="justify-center" />
        </div>
        <div className="mt-8 w-full max-w-[420px]" data-sale>
          <BottonePrenota origine="chiusura" className="w-full" />
        </div>
      </div>
    </section>
  );
}

// ---------- I) Piè di pagina ----------
export function PiePagina() {
  return (
    <footer className="relative border-t border-white/8 pb-28 pt-16 md:pb-12">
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
