"use client";

import { useEffect, useId, useRef, useState, type FormEvent, type MouseEvent } from "react";
import { WhatsAppIcon } from "@/components/ui/Icons";
import { site } from "@/data/site";
import { biscottoConferma, nuovoCodice, segnaContato } from "@/lib/pacchetto/conferma";
import { invia, vaiAllaConferma } from "@/lib/pacchetto/invio";
import { conversione, track } from "@/lib/track";
import { ORARI_VIDEOCALL, prossimiGiorni, type Giorno } from "@/lib/pacchetto/giorni";
import { PRENOTA } from "@content/pacchetto-2027";

/**
 * Prenotazione della videocall: la stessa della home (giorno, orario, poi chi sei), ma senza il passo
 * "Di cosa hai bisogno?": chi arriva qui vuole il Pacchetto Partenza 2027, e l'interesse viene segnato da solo.
 * L'ultimo tasto è "Prenota su WhatsApp", come nella home: un link vero a wa.me con il messaggio già scritto
 * (non window.open, così si apre anche dai browser dentro Instagram e Facebook). Nello stesso momento il contatto
 * va al nostro server (database + email + gestionale): resta anche se il messaggio su WhatsApp non viene inviato.
 * Chi non usa WhatsApp ha il secondo tasto, che prenota e basta.
 * È un modulo vero: senza JavaScript si vedono giorni, orari e campi tutti insieme e l'invio funziona lo stesso.
 * Nome e telefono non finiscono mai dentro un indirizzo del nostro sito.
 */
export function Calendario({ giorni: iniziali }: { giorni: Giorno[] }) {
  const uid = useId();
  const [giorni, setGiorni] = useState(iniziali);
  const [vivo, setVivo] = useState(false);
  const [passo, setPasso] = useState(0);
  const [giorno, setGiorno] = useState("");
  const [ora, setOra] = useState("");
  const [presi, setPresi] = useState<string[]>([]);
  const [errore, setErrore] = useState("");
  const [campi, setCampi] = useState<Record<string, string>>({});
  const [invio, setInvio] = useState(false);
  const titolo = useRef<HTMLHeadingElement>(null);
  const modulo = useRef<HTMLFormElement>(null);
  const toccato = useRef(false);

  useEffect(() => {
    // La pagina è statica: i giorni si ricalcolano qui, con l'ora di adesso
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setGiorni(prossimiGiorni());
    setVivo(true);
    fetch("/api/pacchetto-2027/orari")
      .then((r) => (r.ok ? r.json() : { presi: [] }))
      .then((j: { presi?: string[] }) => setPresi(Array.isArray(j.presi) ? j.presi : []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (toccato.current) titolo.current?.focus({ preventScroll: true });
  }, [passo]);

  const g = giorni.find((x) => x.id === giorno);
  const occupato = (o: string) => presi.includes(`${giorno}|${o}`);

  const scegliGiorno = (id: string) => {
    setGiorno(id);
    setErrore("");
    if (ora && presi.includes(`${id}|${ora}`)) setOra("");
  };

  const avanti = () => {
    if (!giorno || !ora) return setErrore("Scegli un giorno e un orario.");
    toccato.current = true;
    setErrore("");
    setPasso(1);
    // scelto l'orario: la prenotazione è iniziata (parte solo con il consenso)
    track("inizio_prenotazione", { tipo: "videocall" });
  };

  /** Legge i tre campi e dice cosa manca: se manca qualcosa mostra l'errore, mette il cursore lì e torna null. */
  const leggiCampi = (f: HTMLFormElement) => {
    const d = new FormData(f);
    const testo = (k: string) => String(d.get(k) ?? "").trim();
    const nome = testo("nome");
    const attivita = testo("attivita");
    const telefono = testo("telefono");
    const sbagliati: Record<string, string> = {};
    if (nome.length < 2) sbagliati.nome = "Scrivi il tuo nome.";
    if (attivita.length < 2) sbagliati.attivita = "Scrivi il nome della tua attività.";
    if (telefono.replace(/\D/g, "").length < 6) sbagliati.telefono = "Scrivi il numero a cui chiamarti.";
    setCampi(sbagliati);
    const primo = Object.keys(sbagliati)[0];
    if (primo) {
      document.getElementById(`${uid}-${primo}`)?.focus();
      setErrore(sbagliati[primo]);
      return null;
    }
    return { nome, attivita, telefono, sito_web: testo("sito_web") };
  };

  // Secondo tasto ("Prenota senza WhatsApp") e invio con il tasto Invio: si aspetta la risposta del server
  const manda = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (invio) return;
    if (passo === 0) return avanti();
    const dati = leggiCampi(e.currentTarget);
    if (!dati) return;
    setErrore("");
    setInvio(true);
    const esito = await invia({ tipo: "videocall", ...dati, giorno, ora });
    if (esito.ok) return vaiAllaConferma();
    setInvio(false);
    setCampi(esito.campi ?? {});
    setErrore(esito.messaggio);
    if (esito.occupato) {
      setPresi((v) => [...v, `${giorno}|${ora}`]);
      setOra("");
      toccato.current = true;
      setPasso(0);
    }
  };

  // Primo tasto: il tocco apre WhatsApp (è un link vero). Qui si controllano i dati, si scrive il messaggio,
  // si conta la prenotazione subito (chi passa a WhatsApp spesso non torna su questa scheda) e si salva il contatto.
  const suWhatsapp = (e: MouseEvent<HTMLAnchorElement>) => {
    const f = modulo.current;
    if (invio || !f) return e.preventDefault();
    if (!giorno || !ora || !g) {
      e.preventDefault();
      toccato.current = true;
      setErrore("Scegli un giorno e un orario.");
      return setPasso(0);
    }
    const dati = leggiCampi(f);
    if (!dati || dati.sito_web) return e.preventDefault();

    e.currentTarget.href = `${site.whatsappUrl}?text=${encodeURIComponent(
      `Ciao Apex, sono ${dati.nome} di ${dati.attivita}. Vorrei prenotare la videocall gratuita di ${PRENOTA.durataMinuti} minuti per il ${PRENOTA.interesse}. Quando: ${g.lungo} alle ${ora}.`,
    )}`;
    setErrore("");
    setInvio(true);

    const sicuro = window.location.protocol === "https:";
    const conferma = { id: nuovoCodice(), tipo: "videocall" as const, giorno, ora };
    document.cookie = biscottoConferma(conferma, sicuro);
    let contato = "";
    conversione("prenotazione_videocall", conferma.id, "", (fatto) => {
      contato += fatto;
      segnaContato(fatto);
    });
    track("prenotazione_completata", { tipo: "videocall" });

    const pausa = new Promise((fatto) => window.setTimeout(fatto, 1200));
    void Promise.all([invia({ tipo: "videocall", ...dati, giorno, ora }), pausa]).then(() => {
      // La risposta del server può aver riscritto il biscotto: resta il nostro, con quello che è già stato contato
      document.cookie = biscottoConferma(conferma, sicuro, contato);
      vaiAllaConferma();
    });
  };

  return (
    <form ref={modulo} method="post" action="/api/pacchetto-2027/contatto" onSubmit={manda} noValidate={vivo} className="p27-scheda" data-attivo={passo} aria-labelledby={`${uid}-titolo`}>
      <input type="hidden" name="tipo" value="videocall" />
      <div className="p27-miele" aria-hidden="true">
        <label htmlFor={`${uid}-sito`}>Sito web (lascia vuoto)</label>
        <input id={`${uid}-sito`} name="sito_web" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      {/* Senza JavaScript i due passi si vedono insieme (lo decide il CSS con html.js, già dal primo fotogramma) */}
      <ol role="list" aria-label="Passi della prenotazione" className="p27-solo-js flex border-b-2 border-ink">
        {["Quando ti va bene", "Chi sei"].map((p, i) => (
          <li
            key={p}
            aria-current={passo === i ? "step" : undefined}
            className={`flex flex-1 items-center gap-2 px-4 py-3 font-mono text-[12px] font-semibold uppercase leading-tight tracking-[0.08em] ${i > 0 ? "border-l-2 border-ink" : ""} ${passo === i ? "bg-ink text-crema" : i < passo ? "bg-lime" : ""}`}
          >
            <span className="font-display text-[20px] leading-none">{i + 1}</span>
            {p}
          </li>
        ))}
      </ol>

      <div className="p-5 sm:p-8">
        <div data-passo="0">
          <h3 id={`${uid}-titolo`} ref={passo === 0 ? titolo : undefined} tabIndex={-1} className="font-display text-[clamp(30px,1rem+2.4vw,48px)] uppercase leading-[0.95] outline-none">
            Quando ti va bene?
          </h3>
          <p className="mt-2 text-[16px] font-medium">
            Videocall gratuita di {PRENOTA.durataMinuti} minuti. Scegli un orario: te lo confermiamo noi.
          </p>

          <fieldset className="mt-5">
            <legend className="p27-nome-campo">Giorno</legend>
            <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-6">
              {giorni.map((d) => (
                <label key={d.id} className="p27-scelta">
                  <input type="radio" name="giorno" value={d.id} required checked={giorno === d.id} onChange={() => scegliGiorno(d.id)} aria-label={d.lungo} />
                  <span className="py-2">
                    <span className="font-mono text-[11px] font-semibold uppercase">{d.giorno}</span>
                    <span className="mt-1 font-display text-[30px]">{d.numero}</span>
                    <span className="font-mono text-[11px] font-semibold uppercase">{d.mese}</span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset className="mt-5">
            <legend className="p27-nome-campo">Orario</legend>
            <div className="mt-2 grid grid-cols-4 gap-2 sm:grid-cols-7">
              {ORARI_VIDEOCALL.map((o) => (
                <label key={o} className="p27-scelta">
                  <input
                    type="radio"
                    name="ora"
                    value={o}
                    required
                    disabled={Boolean(giorno) && occupato(o)}
                    checked={ora === o}
                    onChange={() => {
                      setOra(o);
                      setErrore("");
                    }}
                    aria-label={`Alle ${o}${giorno && occupato(o) ? ", già occupato" : ""}`}
                  />
                  <span className="font-mono text-[15px] font-semibold">{o}</span>
                </label>
              ))}
            </div>
          </fieldset>
        </div>

        <div data-passo="1">
          <h3 ref={passo === 1 ? titolo : undefined} tabIndex={-1} className="font-display text-[clamp(30px,1rem+2.4vw,48px)] uppercase leading-[0.95] outline-none">
            Ultima cosa: chi sei?
          </h3>
          {g && (
            <p className="mt-2 text-[16px] font-medium">
              Videocall <strong>{g.lungo} alle {ora}</strong>.{" "}
              <button type="button" className="min-h-11 font-semibold underline decoration-2 underline-offset-4" onClick={() => { toccato.current = true; setErrore(""); setPasso(0); }}>
                Cambia
              </button>
            </p>
          )}
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="block" htmlFor={`${uid}-nome`}>
              <span className="p27-nome-campo">Il tuo nome</span>
              <input id={`${uid}-nome`} name="nome" required minLength={2} maxLength={80} autoComplete="name" className="p27-campo" aria-invalid={campi.nome ? true : undefined} />
            </label>
            <label className="block" htmlFor={`${uid}-attivita`}>
              <span className="p27-nome-campo">La tua attività</span>
              <input id={`${uid}-attivita`} name="attivita" required minLength={2} maxLength={120} autoComplete="organization" className="p27-campo" aria-invalid={campi.attivita ? true : undefined} />
            </label>
            <label className="block sm:col-span-2" htmlFor={`${uid}-telefono`}>
              <span className="p27-nome-campo">Il tuo telefono</span>
              <input id={`${uid}-telefono`} name="telefono" type="tel" inputMode="tel" required minLength={6} maxLength={30} autoComplete="tel" className="p27-campo" aria-invalid={campi.telefono ? true : undefined} />
            </label>
          </div>
        </div>

        <p role="alert" className={`mt-4 border-2 border-ink bg-surface px-3 py-2.5 text-[16px] font-semibold ${errore ? "" : "hidden"}`}>
          {errore}
        </p>

        {passo === 1 ? (
          <>
            <div className="mt-6 grid gap-3 sm:flex sm:flex-wrap sm:items-center sm:gap-4">
              <a
                href={site.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={suWhatsapp}
                className="p27-tasto w-full sm:w-auto"
                data-stile="pieno"
                aria-disabled={invio}
                style={{ ["--tasto" as string]: "var(--lime)" }}
              >
                <WhatsAppIcon size={24} />
                {invio ? "Si apre WhatsApp" : "Prenota su WhatsApp"}
                {!invio && <span aria-hidden="true">→</span>}
              </a>
              <button type="submit" className="p27-tasto w-full sm:w-auto" data-stile="bordo" aria-disabled={invio}>
                {invio ? "Invio in corso" : "Prenota senza WhatsApp"}
              </button>
            </div>
            <p className="mt-4 text-[14px] font-medium leading-snug">
              Con WhatsApp si apre il messaggio già scritto: ti basta inviarlo. Ti confermiamo l&apos;orario entro 24 ore.
            </p>
          </>
        ) : (
          <div className="mt-6 flex flex-wrap items-center gap-4">
            <button type="submit" className="p27-tasto w-full sm:w-auto" data-stile="pieno" aria-disabled={invio} style={{ ["--tasto" as string]: "var(--lime)" }}>
              <span className="p27-solo-js">Continua</span>
              <span className="p27-senza-js">Prenota la videocall</span>
              <span aria-hidden="true">→</span>
            </button>
          </div>
        )}
        <p className={`text-[14px] font-medium leading-snug ${passo === 1 ? "mt-2" : "mt-4"}`}>
          {passo === 0 && <span className="p27-senza-js">Ti confermiamo l&apos;orario entro 24 ore al numero che lasci. </span>}
          Per qualsiasi cosa:{" "}
          <a href={`tel:+${site.whatsappNumber}`} className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4" data-track="click_telefono" data-track-posizione="calendario">
            {site.whatsappDisplay}
          </a>
        </p>
      </div>
    </form>
  );
}
