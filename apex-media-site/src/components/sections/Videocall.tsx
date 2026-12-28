"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, type MouseEvent } from "react";
import { Container } from "@/components/ui/Container";
import { WhatsAppIcon } from "@/components/ui/Icons";
import { site } from "@/data/site";
import { festivo } from "@/lib/festivi";
import { inviaConRisposta, inviaRichiesta, telefonoValido } from "@/lib/richiesta";
import { track } from "@/lib/track";
import {
  DURATA,
  ESIGENZE,
  MEZZI,
  ORARI,
  type EsigenzaId,
  type MezzoId,
} from "@/data/videocall";

type Giorno = {
  id: string;
  giorno: string;
  numero: string;
  mese: string;
  lungo: string;
};

/** I prossimi 6 giorni lavorativi (lunedì–sabato, festivi esclusi) da domani, con l'ora di Roma. */
function prossimiGiorni(): Giorno[] {
  const out: Giorno[] = [];
  const oggi = new Date(
    new Date().toLocaleString("en-US", { timeZone: "Europe/Rome" }),
  );
  const d = new Date(oggi.getFullYear(), oggi.getMonth(), oggi.getDate());
  while (out.length < 6) {
    d.setDate(d.getDate() + 1);
    if (d.getDay() === 0 || festivo(d)) continue;
    const f = (o: Intl.DateTimeFormatOptions) =>
      d.toLocaleDateString("it-IT", o);
    out.push({
      // data di Roma (toISOString sarebbe il giorno prima, in ora di Greenwich)
      id: [d.getFullYear(), d.getMonth() + 1, d.getDate()]
        .map((n) => String(n).padStart(2, "0"))
        .join("-"),
      giorno: f({ weekday: "short" }).replace(".", ""),
      numero: f({ day: "numeric" }),
      mese: f({ month: "short" }).replace(".", ""),
      lungo: f({ weekday: "long", day: "numeric", month: "long" }),
    });
  }
  return out;
}

const COLORI = [
  "bg-lime",
  "bg-sole",
  "bg-rosa",
  "bg-prato",
  "bg-arancio",
  "bg-crema",
];

/**
 * Prenotazione della videochiamata gratuita, in tre passi:
 * 1. di cosa hai bisogno, 2. quando e come, 3. nome e attività.
 * Accanto, la videochiamata disegnata si riempie con le scelte (ordine del giorno).
 * Alla fine si apre WhatsApp con la richiesta già scritta: la stessa richiesta arriva nel gestionale.
 */
export function Videocall() {
  const uid = useId();
  const [passo, setPasso] = useState(0);
  const [esigenze, setEsigenze] = useState<EsigenzaId[]>([]);
  const [giorni, setGiorni] = useState<Giorno[]>([]);
  const [giorno, setGiorno] = useState("");
  const [orario, setOrario] = useState("");
  const [mezzo, setMezzo] = useState<MezzoId>("meet");
  const [nome, setNome] = useState("");
  const [attivita, setAttivita] = useState("");
  const [telefono, setTelefono] = useState("");
  const [errore, setErrore] = useState("");
  const [inviata, setInviata] = useState<false | "whatsapp" | "ricontatto">(false);
  const [invio, setInvio] = useState(false);
  const titolo = useRef<HTMLHeadingElement>(null);
  const toccato = useRef(false);

  useEffect(() => {
    if (toccato.current) titolo.current?.focus({ preventScroll: true });
  }, [passo]);

  const vai = (p: number) => {
    toccato.current = true;
    setErrore("");
    setPasso(p);
  };

  const scegli = (id: EsigenzaId) =>
    setEsigenze((v) =>
      v.includes(id) ? v.filter((x) => x !== id) : [...v, id],
    );

  const g = giorni.find((x) => x.id === giorno);
  const quando = g ? `${g.lungo}${orario ? ` alle ${orario}` : ""}` : "";
  const nomeMezzo = MEZZI.find((m) => m.id === mezzo)?.testo ?? "";
  const brevi = ESIGENZE.filter((e) => esigenze.includes(e.id)).map(
    (e) => e.breve,
  );

  const avanti1 = () => {
    if (!esigenze.length)
      return setErrore("Scegli almeno una cosa: bastano pochi tocchi.");
    track("click_cta", {
      posizione: "videochiamata-passo-1",
      esigenze: esigenze.join(","),
    });
    // I giorni si calcolano qui (non al primo render) così server e browser non litigano sulla data
    if (!giorni.length) setGiorni(prossimiGiorni());
    vai(1);
  };
  const avanti2 = () => {
    if (!giorno || !orario) return setErrore("Scegli un giorno e un orario.");
    vai(2);
  };

  // Messaggio già scritto per WhatsApp: il tasto finale è un link vero a wa.me
  // (non window.open), così si apre anche dai browser dentro Instagram e Facebook.
  const testo = [
    `Ciao Apex, sono ${nome.trim()} di ${attivita.trim()}.`,
    `Vorrei prenotare la videochiamata gratuita di ${DURATA}.`,
    `Mi serve: ${brevi.join(", ")}.`,
    `Quando: ${quando}.`,
    `Come: ${nomeMezzo}.`,
  ].join(" ");
  const linkWhatsapp = `${site.whatsappUrl}?text=${encodeURIComponent(testo)}`;

  const manca = () =>
    nome.trim().length < 2
      ? "Scrivi il tuo nome."
      : attivita.trim().length < 2
        ? "Scrivi che attività hai."
        : "";
  const richiesta = (nota = "") => ({
    nome,
    attivita,
    telefono,
    messaggio: `${nota}Serve: ${brevi.join(", ")}.`,
    videochiamata: { giorno, ora: orario, mezzo: nomeMezzo },
  });
  const segna = (contatto: string) =>
    track("videochiamata_prenotata", {
      esigenze: esigenze.join(","),
      mezzo,
      orario,
      contatto,
    });

  // Senza WhatsApp: serve il numero e si aspetta la conferma del gestionale
  const ricontattami = async () => {
    if (invio) return;
    if (manca()) return setErrore(manca());
    if (!telefono.trim() || !telefonoValido(telefono)) {
      document.getElementById(`${uid}-telefono`)?.focus();
      return setErrore("Scrivi il tuo numero: ti ricontattiamo lì.");
    }
    setErrore("");
    setInvio(true);
    const ok = await inviaConRisposta(richiesta("Vuole essere ricontattato al telefono. "));
    setInvio(false);
    if (!ok)
      return setErrore(
        `Non siamo riusciti a inviare la richiesta. Riprova, oppure chiamaci al ${site.whatsappDisplay}.`,
      );
    segna("ricontatto");
    track("form_submit", { tipo: "ricontatto", posizione: "videochiamata" });
    setInviata("ricontatto");
  };

  const invia = (ev: MouseEvent<HTMLAnchorElement>) => {
    const no =
      manca() ||
      (telefonoValido(telefono)
        ? ""
        : "Controlla il numero, oppure lascialo vuoto.");
    if (no) {
      ev.preventDefault();
      return setErrore(no);
    }
    setErrore("");
    inviaRichiesta(richiesta());
    segna("whatsapp");
    // Il link si apre; la schermata "Fatto" arriva un attimo dopo, senza bloccare il tocco
    window.setTimeout(() => setInviata("whatsapp"), 300);
  };

  const passi = ["Di cosa hai bisogno", "Quando ti va bene", "Chi sei"];

  return (
    <section
      id="videochiamata"
      aria-labelledby="vc-titolo"
      className="scroll-mt-[var(--nav-h)] border-t border-ink/10 bg-elettrico py-16 text-crema lg:py-24"
      data-section="videochiamata"
    >
      <Container>
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="font-mono text-[12px] uppercase tracking-[0.12em] text-crema/75">
              Gratis · {DURATA} · senza impegno
            </p>
            <h2
              id="vc-titolo"
              className="mt-3 font-display text-[clamp(2.75rem,1rem+7vw,7.5rem)] uppercase leading-[0.95]"
            >
              Prenota una
              <br />
              <span className="my-1 inline-block bg-lime px-2 pt-1 leading-[0.92] text-ink">
                videochiamata
              </span>{" "}
              con noi.
            </h2>
          </div>
          <p className="max-w-[30rem] text-[17px] leading-snug text-crema/85 lg:text-[19px]">
            Ci dici cosa ti serve, guardiamo insieme la tua attività e ti
            diciamo cosa faremmo e quanto costa. Se non fa per te, te lo diciamo
            subito.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-8 lg:mt-14 lg:grid-cols-12 lg:gap-10">
          {/* ---------------------------------------------------- prenotazione */}
          <div className="border-2 border-ink bg-crema text-ink shadow-[8px_8px_0_var(--ink)] lg:col-span-7">
            <ol
              className="flex border-b-2 border-ink"
              aria-label="Passi della prenotazione"
            >
              {passi.map((p, i) => (
                <li
                  key={p}
                  aria-current={passo === i ? "step" : undefined}
                  className={`flex flex-1 items-center gap-2 px-3 py-3 font-mono text-[11px] uppercase leading-tight tracking-[0.08em] sm:px-4 sm:text-[12px] ${i > 0 ? "border-l-2 border-ink" : ""} ${inviata || i < passo ? "bg-lime" : passo === i ? "bg-ink text-crema" : ""}`}
                >
                  <span className="font-display text-[20px] leading-none">
                    {i + 1}
                  </span>
                  <span className="hidden sm:inline">{p}</span>
                </li>
              ))}
            </ol>

            <div className="p-5 sm:p-8">
              {inviata ? (
                <div role="status">
                  <h3
                    ref={titolo}
                    tabIndex={-1}
                    className="font-display text-[clamp(2rem,1rem+3vw,3.25rem)] uppercase leading-[0.95] outline-none"
                  >
                    Fatto, {nome.trim().split(" ")[0]}!
                  </h3>
                  {inviata === "ricontatto" ? (
                    <p className="mt-4 text-[17px] leading-snug">
                      Ti ricontattiamo noi al <strong>{telefono.trim()}</strong>{" "}
                      entro 24 ore per confermare <strong>{quando}</strong>. Non
                      devi fare altro.
                    </p>
                  ) : (
                    <p className="mt-4 text-[17px] leading-snug">
                      Invia il messaggio che si è aperto su WhatsApp: ti
                      confermiamo l&apos;orario di <strong>{quando}</strong>{" "}
                      entro 24 ore e ti mandiamo il link.
                    </p>
                  )}
                  <div className="mt-6 flex flex-wrap gap-3">
                    {inviata === "whatsapp" && (
                      <a
                        href={linkWhatsapp}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="pf-tasto bg-prato text-ink"
                        data-track="click_whatsapp"
                        data-track-posizione="videochiamata-fatto"
                      >
                        <WhatsAppIcon /> Non si è aperto? Tocca qui
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setInviata(false);
                        vai(0);
                      }}
                      className="min-h-[46px] px-2 font-semibold underline decoration-2 underline-offset-4"
                    >
                      Cambia la richiesta
                    </button>
                  </div>
                </div>
              ) : passo === 0 ? (
                <div>
                  <h3
                    ref={titolo}
                    tabIndex={-1}
                    className="font-display text-[clamp(1.9rem,1rem+2.4vw,3rem)] uppercase leading-[0.95] outline-none"
                  >
                    Di cosa hai bisogno?
                  </h3>
                  <p className="mt-2 text-[15px] text-ink/65">
                    Puoi sceglierne più di una.
                  </p>
                  <ul
                    role="list"
                    className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2"
                  >
                    {ESIGENZE.map((e, i) => {
                      const on = esigenze.includes(e.id);
                      return (
                        <li key={e.id}>
                          <button
                            type="button"
                            aria-pressed={on}
                            onClick={() => scegli(e.id)}
                            className={`flex min-h-[64px] w-full items-center justify-between gap-3 border-2 border-ink px-4 text-left text-[17px] font-semibold leading-tight transition-transform hover:-translate-y-0.5 ${on ? `${COLORI[i % COLORI.length]} shadow-[4px_4px_0_var(--ink)]` : "bg-white"}`}
                          >
                            {e.testo}
                            <span
                              aria-hidden="true"
                              className={`grid size-6 shrink-0 place-content-center border-2 border-ink text-[14px] ${on ? "bg-ink text-crema" : "bg-white"}`}
                            >
                              {on ? "✓" : ""}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                  <Errore testo={errore} />
                  <Avanti onClick={avanti1}>Scegli il giorno</Avanti>
                </div>
              ) : passo === 1 ? (
                <div>
                  <h3
                    ref={titolo}
                    tabIndex={-1}
                    className="font-display text-[clamp(1.9rem,1rem+2.4vw,3rem)] uppercase leading-[0.95] outline-none"
                  >
                    Quando ti va bene?
                  </h3>
                  <p className="mt-2 text-[15px] text-ink/65">
                    Scegli un orario: te lo confermiamo noi.
                  </p>
                  <div
                    role="group"
                    aria-label="Giorno"
                    className="-mx-1 mt-5 flex gap-2 overflow-x-auto px-1 pb-2 [scrollbar-width:none]"
                  >
                    {giorni.map((d) => (
                      <button
                        key={d.id}
                        type="button"
                        aria-pressed={giorno === d.id}
                        aria-label={d.lungo}
                        onClick={() => setGiorno(d.id)}
                        className={`flex min-w-[72px] shrink-0 flex-col items-center border-2 border-ink py-2 leading-none ${giorno === d.id ? "bg-ink text-crema" : "bg-white hover:bg-lime"}`}
                      >
                        <span className="font-mono text-[11px] uppercase">
                          {d.giorno}
                        </span>
                        <span className="mt-1 font-display text-[30px]">
                          {d.numero}
                        </span>
                        <span className="font-mono text-[11px] uppercase">
                          {d.mese}
                        </span>
                      </button>
                    ))}
                  </div>
                  <div
                    role="group"
                    aria-label="Orario"
                    className="mt-3 flex flex-wrap gap-2"
                  >
                    {ORARI.map((o) => (
                      <button
                        key={o}
                        type="button"
                        aria-pressed={orario === o}
                        onClick={() => setOrario(o)}
                        className={`min-h-11 min-w-[76px] border-2 border-ink px-3 font-mono text-[15px] font-semibold ${orario === o ? "bg-ink text-crema" : "bg-white hover:bg-lime"}`}
                      >
                        {o}
                      </button>
                    ))}
                  </div>
                  <p className="mt-6 font-mono text-[12px] uppercase tracking-[0.08em] text-ink/60">
                    Come preferisci sentirci
                  </p>
                  <div
                    role="group"
                    aria-label="Come"
                    className="mt-2 flex flex-wrap gap-2"
                  >
                    {MEZZI.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        aria-pressed={mezzo === m.id}
                        onClick={() => setMezzo(m.id)}
                        className={`min-h-11 border-2 border-ink px-3.5 text-[15px] font-semibold ${mezzo === m.id ? "bg-sole" : "bg-white hover:bg-lime"}`}
                      >
                        {m.testo}
                      </button>
                    ))}
                  </div>
                  <Errore testo={errore} />
                  <div className="flex flex-wrap items-center gap-4">
                    <Avanti onClick={avanti2}>Ultimo passo</Avanti>
                    <Indietro onClick={() => vai(0)} />
                  </div>
                </div>
              ) : (
                <div>
                  <h3
                    ref={titolo}
                    tabIndex={-1}
                    className="font-display text-[clamp(1.9rem,1rem+2.4vw,3rem)] uppercase leading-[0.95] outline-none"
                  >
                    Ultima cosa: chi sei?
                  </h3>
                  <div className="mt-5 grid gap-4 sm:grid-cols-2">
                    <label className="block" htmlFor={`${uid}-nome`}>
                      <span className="font-mono text-[12px] uppercase tracking-[0.08em] text-ink/60">
                        Il tuo nome
                      </span>
                      <input
                        id={`${uid}-nome`}
                        value={nome}
                        onChange={(e) => setNome(e.target.value)}
                        maxLength={80}
                        autoComplete="given-name"
                        placeholder="Es. Giulia"
                        className="mt-1.5 block min-h-12 w-full border-2 border-ink bg-white px-3 text-[17px] outline-none focus:shadow-[4px_4px_0_var(--ink)]"
                      />
                    </label>
                    <label className="block" htmlFor={`${uid}-attivita`}>
                      <span className="font-mono text-[12px] uppercase tracking-[0.08em] text-ink/60">
                        La tua attività
                      </span>
                      <input
                        id={`${uid}-attivita`}
                        value={attivita}
                        onChange={(e) => setAttivita(e.target.value)}
                        maxLength={120}
                        autoComplete="organization"
                        placeholder="Es. Pizzeria Da Mario"
                        className="mt-1.5 block min-h-12 w-full border-2 border-ink bg-white px-3 text-[17px] outline-none focus:shadow-[4px_4px_0_var(--ink)]"
                      />
                    </label>
                    <label
                      className="block sm:col-span-2"
                      htmlFor={`${uid}-telefono`}
                    >
                      <span className="font-mono text-[12px] uppercase tracking-[0.08em] text-ink/60">
                        Il tuo telefono (serve se vuoi essere ricontattato)
                      </span>
                      <input
                        id={`${uid}-telefono`}
                        type="tel"
                        inputMode="tel"
                        value={telefono}
                        onChange={(e) => setTelefono(e.target.value)}
                        maxLength={30}
                        autoComplete="tel"
                        className="mt-1.5 block min-h-12 w-full border-2 border-ink bg-white px-3 text-[17px] outline-none focus:shadow-[4px_4px_0_var(--ink)]"
                      />
                    </label>
                  </div>
                  <Errore testo={errore} />
                  <div className="mt-6 flex flex-wrap items-center gap-4">
                    <a
                      href={linkWhatsapp}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={invia}
                      className="inline-flex min-h-16 items-center gap-3 border-2 border-ink bg-lime px-6 font-display text-[22px] uppercase leading-none text-ink shadow-[5px_5px_0_var(--ink)] transition-transform hover:-translate-y-0.5 sm:px-8 sm:text-[26px]"
                    >
                      <WhatsAppIcon size={24} />
                      Prenota su WhatsApp <span aria-hidden="true">→</span>
                    </a>
                    <button
                      type="button"
                      onClick={ricontattami}
                      aria-disabled={invio}
                      className="inline-flex min-h-16 items-center border-2 border-ink bg-white px-6 font-display text-[20px] uppercase leading-none text-ink transition-transform hover:-translate-y-0.5 sm:text-[22px]"
                    >
                      {invio ? "Invio in corso" : "Ricontattatemi voi"}
                    </button>
                    <Indietro onClick={() => vai(1)} />
                  </div>
                  <p className="mt-4 text-[14px] text-ink/60">
                    Con WhatsApp si apre la richiesta già scritta. Se preferisci,
                    lasci il numero e ti chiamiamo noi. Usiamo i dati solo per
                    risponderti:{" "}
                    <Link href="/privacy" className="underline">
                      privacy
                    </Link>
                    .
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* ---------------------------------------------------- videochiamata disegnata */}
          <figure
            className="lg:col-span-5"
            aria-label="Anteprima della videochiamata"
          >
            <div className="overflow-hidden rounded-[14px] border-2 border-ink bg-ink shadow-[8px_8px_0_rgb(11_13_20/0.5)]">
              <div className="flex items-center justify-between px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.08em] text-crema/70">
                <span className="flex items-center gap-2">
                  <span
                    className="vc-punto size-2 rounded-full bg-rosa"
                    aria-hidden="true"
                  />
                  Videochiamata · {DURATA}
                </span>
                <span>{nomeMezzo}</span>
              </div>
              <div className="grid grid-cols-2 gap-2 px-2">
                <Riquadro colore="bg-sole" sigla="AM" nome="Apex Media" parla />
                <Riquadro
                  colore="bg-lime"
                  sigla={(nome.trim()[0] ?? "T").toUpperCase()}
                  nome={attivita.trim() || nome.trim() || "Tu"}
                />
              </div>
              <div className="m-2 rounded-[10px] bg-crema p-4 text-ink">
                <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-ink/60">
                  Ordine del giorno
                </p>
                <ul
                  role="list"
                  className="mt-2 grid gap-1.5 text-[15px] font-semibold leading-snug"
                >
                  {brevi.length ? (
                    brevi.map((b) => (
                      <li key={b} className="vc-voce flex gap-2">
                        <span aria-hidden="true">✓</span>
                        {b}
                      </li>
                    ))
                  ) : (
                    <li className="text-ink/45">Scegli di cosa hai bisogno…</li>
                  )}
                  <li className="flex gap-2 text-ink/70">
                    <span aria-hidden="true">✓</span>
                    Cosa faremmo per te e quanto costa
                  </li>
                </ul>
                <p className="mt-3 border-t border-ink/15 pt-3 font-mono text-[13px]">
                  {quando ? (
                    <span className="capitalize">{quando}</span>
                  ) : (
                    "Giorno e ora: da scegliere"
                  )}
                </p>
              </div>
              <div
                className="flex items-center justify-center gap-3 pb-4 pt-1"
                aria-hidden="true"
              >
                <Tasto>
                  <path d="M8 2.5a2 2 0 0 1 2 2v4a2 2 0 1 1-4 0v-4a2 2 0 0 1 2-2ZM4 8a4 4 0 0 0 8 0M8 12v2" />
                </Tasto>
                <Tasto>
                  <path d="M2 5h8v6H2zM10 7l4-2v6l-4-2" />
                </Tasto>
                <span className="grid h-10 place-content-center rounded-full bg-prato px-5 font-display text-[16px] uppercase text-ink">
                  Entra
                </span>
              </div>
            </div>
            <figcaption className="mt-3 text-[13px] text-crema/70">
              Dall&apos;altra parte ci siamo noi, Alex e Federico.{" "}
              {site.responseTime}.
            </figcaption>
          </figure>
        </div>

        {/* Chi non vuole prenotare ha comunque due strade veloci */}
        <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 text-[16px]">
          <span className="text-crema/75">Preferisci subito?</span>
          <a
            href={`${site.whatsappUrl}?text=${encodeURIComponent("Ciao Apex, vorrei fissare una videochiamata.")}`}
            target="_blank"
            rel="noopener noreferrer"
            data-scelta-contatto
            data-track="click_cta"
            data-track-posizione="videochiamata"
            className="inline-flex min-h-11 items-center gap-2 font-semibold underline decoration-2 underline-offset-4"
          >
            <WhatsAppIcon /> Scrivici su WhatsApp
          </a>
          <a
            href={`tel:+${site.whatsappNumber}`}
            data-track="click_cta"
            data-track-posizione="videochiamata-telefono"
            className="inline-flex min-h-11 items-center font-semibold underline decoration-2 underline-offset-4"
          >
            Chiama {site.whatsappDisplay}
          </a>
        </div>
      </Container>
    </section>
  );
}

function Riquadro({
  colore,
  sigla,
  nome,
  parla = false,
}: {
  colore: string;
  sigla: string;
  nome: string;
  parla?: boolean;
}) {
  return (
    <div className="relative aspect-[4/3] overflow-hidden rounded-[10px] bg-[#1b1f2c]">
      <span
        className={`absolute left-1/2 top-1/2 grid aspect-square h-[52%] -translate-x-1/2 -translate-y-1/2 place-content-center rounded-full font-display text-[clamp(1.5rem,1rem+2vw,2.5rem)] text-ink ${colore} ${parla ? "vc-parla" : ""}`}
        aria-hidden="true"
      >
        {sigla}
      </span>
      <span className="absolute bottom-2 left-2 max-w-[90%] truncate rounded bg-ink/70 px-2 py-0.5 text-[12px] font-semibold text-crema">
        {nome}
      </span>
    </div>
  );
}

function Tasto({ children }: { children: React.ReactNode }) {
  return (
    <span className="grid size-10 place-content-center rounded-full bg-crema/15 text-crema">
      <svg
        width="16"
        height="16"
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
      >
        {children}
      </svg>
    </span>
  );
}

function Avanti({
  onClick,
  children,
}: {
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="mt-6 inline-flex min-h-14 items-center gap-3 border-2 border-ink bg-ink px-6 font-display text-[20px] uppercase leading-none text-crema transition-transform hover:-translate-y-0.5 sm:text-[22px]"
    >
      {children} <span aria-hidden="true">→</span>
    </button>
  );
}

function Indietro({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="mt-6 min-h-11 px-1 text-[15px] font-semibold underline decoration-2 underline-offset-4"
    >
      Indietro
    </button>
  );
}

function Errore({ testo }: { testo: string }) {
  return testo ? (
    <p role="alert" className="mt-4 font-semibold text-[#c8102e]">
      {testo}
    </p>
  ) : null;
}
