"use client";

import { useId, useRef, useState, type FormEvent } from "react";
import { invia, vaiAllaConferma } from "@/lib/pacchetto/invio";
import { track } from "@/lib/track";

/**
 * "Preferisci che ti chiamiamo noi?": nome, nome dell'attività, telefono e il tasto "Richiamatemi".
 * È un modulo vero (funziona anche senza JavaScript) con un campo nascosto contro i robot.
 */
export function Richiamata({ className = "" }: { className?: string }) {
  const uid = useId();
  const [errore, setErrore] = useState("");
  const [campi, setCampi] = useState<Record<string, string>>({});
  const [invio, setInvio] = useState(false);
  const iniziata = useRef(false);

  const manda = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (invio) return;
    const f = new FormData(e.currentTarget);
    const testo = (k: string) => String(f.get(k) ?? "").trim();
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
      return setErrore(sbagliati[primo]);
    }
    setErrore("");
    setInvio(true);
    const esito = await invia({ tipo: "richiamata", nome, attivita, telefono, sito_web: testo("sito_web") });
    if (esito.ok) {
      track("prenotazione_completata", { tipo: "richiamata" });
      return vaiAllaConferma();
    }
    setInvio(false);
    setCampi(esito.campi ?? {});
    setErrore(esito.messaggio);
  };

  return (
    <form
      method="post"
      action="/api/pacchetto-2027/contatto"
      onSubmit={manda}
      className={className}
      onFocus={() => {
        // primo campo toccato: la richiesta è iniziata (parte solo con il consenso, una volta sola)
        if (iniziata.current) return;
        iniziata.current = true;
        track("inizio_prenotazione", { tipo: "richiamata" });
      }}
    >
      <input type="hidden" name="tipo" value="richiamata" />
      <div className="p27-miele" aria-hidden="true">
        <label htmlFor={`${uid}-sito`}>Sito web (lascia vuoto)</label>
        <input id={`${uid}-sito`} name="sito_web" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <label className="block" htmlFor={`${uid}-nome`}>
          <span className="p27-nome-campo">Il tuo nome</span>
          <input id={`${uid}-nome`} name="nome" required minLength={2} maxLength={80} autoComplete="name" className="p27-campo" aria-invalid={campi.nome ? true : undefined} />
        </label>
        <label className="block" htmlFor={`${uid}-attivita`}>
          <span className="p27-nome-campo">Nome dell&apos;attività</span>
          <input id={`${uid}-attivita`} name="attivita" required minLength={2} maxLength={120} autoComplete="organization" className="p27-campo" aria-invalid={campi.attivita ? true : undefined} />
        </label>
        <label className="block" htmlFor={`${uid}-telefono`}>
          <span className="p27-nome-campo">Telefono</span>
          <input id={`${uid}-telefono`} name="telefono" type="tel" inputMode="tel" required minLength={6} maxLength={30} autoComplete="tel" className="p27-campo" aria-invalid={campi.telefono ? true : undefined} />
        </label>
      </div>
      <p role="alert" className={`mt-4 border-2 border-ink bg-surface px-3 py-2.5 text-[16px] font-semibold ${errore ? "" : "hidden"}`}>
        {errore}
      </p>
      <button type="submit" className="p27-tasto mt-5 w-full sm:w-auto" data-stile="pieno" aria-disabled={invio} style={{ ["--tasto" as string]: "var(--ink)", ["--tasto-testo" as string]: "#fff", ["--tasto-ombra" as string]: "transparent" }}>
        {invio ? "Invio in corso" : "Richiamatemi"}
      </button>
    </form>
  );
}
