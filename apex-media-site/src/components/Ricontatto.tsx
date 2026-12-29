"use client";

import Link from "next/link";
import { useId, useState, type FormEvent } from "react";
import { inviaConRisposta, telefonoValido } from "@/lib/richiesta";
import { track } from "@/lib/track";
import { site } from "@/data/site";

/**
 * "Fatti ricontattare": solo nome e telefono. La richiesta va nel gestionale e qui si aspetta la risposta,
 * perché senza WhatsApp aperto non c'è un'altra strada: se non arriva, lo diciamo.
 */
export function Ricontatto({ posizione, messaggio = "" }: { posizione: string; messaggio?: string }) {
  const uid = useId();
  const [nome, setNome] = useState("");
  const [telefono, setTelefono] = useState("");
  const [trappola, setTrappola] = useState("");
  const [errore, setErrore] = useState<{ campo?: "nome" | "telefono"; testo: string } | null>(null);
  const [stato, setStato] = useState<"scrivi" | "invio" | "fatto">("scrivi");

  const invia = async (ev: FormEvent) => {
    ev.preventDefault();
    if (stato === "invio") return;
    const sbaglia = (campo: "nome" | "telefono", testo: string) => {
      setErrore({ campo, testo });
      document.getElementById(`${uid}-${campo}`)?.focus();
    };
    if (nome.trim().length < 2) return sbaglia("nome", "Scrivi il tuo nome.");
    if (!telefono.trim() || !telefonoValido(telefono))
      return sbaglia("telefono", "Scrivi un numero di telefono valido.");
    setErrore(null);
    setStato("invio");
    const ok = await inviaConRisposta({
      nome,
      attivita: "Da ricontattare",
      telefono,
      messaggio: `Vuole essere ricontattato al telefono.${messaggio ? ` ${messaggio}` : ""}`.slice(0, 2000),
      sito_web: trappola,
    });
    if (!ok) {
      setStato("scrivi");
      return setErrore({ testo: `Non siamo riusciti a inviare la richiesta. Riprova, oppure chiamaci al ${site.whatsappDisplay}.` });
    }
    track("form_submit", { tipo: "ricontatto", posizione });
    setStato("fatto");
  };

  if (stato === "fatto")
    return (
      <p role="status" className="border-2 border-ink bg-lime p-4 text-[17px] font-semibold leading-snug">
        Fatto, {nome.trim().split(" ")[0]}. Ti richiamiamo noi al {telefono.trim()} entro 24 ore.
      </p>
    );

  const campo =
    "mt-1.5 block min-h-12 w-full border-2 border-ink bg-white px-3 text-[17px] outline-none focus:shadow-[4px_4px_0_var(--ink)] aria-[invalid=true]:border-[#c8102e]";
  return (
    <form onSubmit={invia} noValidate className="grid gap-3">
      <label className="block" htmlFor={`${uid}-nome`}>
        <span className="font-mono text-[12px] uppercase tracking-[0.08em] text-ink/70">Il tuo nome</span>
        <input id={`${uid}-nome`} value={nome} onChange={(e) => setNome(e.target.value)} maxLength={80} autoComplete="name" required
          aria-invalid={errore?.campo === "nome"} aria-describedby={errore ? `${uid}-errore` : undefined} className={campo} />
      </label>
      <label className="block" htmlFor={`${uid}-telefono`}>
        <span className="font-mono text-[12px] uppercase tracking-[0.08em] text-ink/70">Il tuo numero di telefono</span>
        <input id={`${uid}-telefono`} type="tel" inputMode="tel" value={telefono} onChange={(e) => setTelefono(e.target.value)} maxLength={30} autoComplete="tel" required
          aria-invalid={errore?.campo === "telefono"} aria-describedby={errore ? `${uid}-errore` : undefined} className={campo} />
      </label>
      {/* Campo per i robot */}
      <div hidden aria-hidden="true">
        <input name="sito_web" tabIndex={-1} autoComplete="off" value={trappola} onChange={(e) => setTrappola(e.target.value)} />
      </div>
      {errore && <p id={`${uid}-errore`} role="alert" className="font-semibold text-[#c8102e]">{errore.testo}</p>}
      <button type="submit" aria-disabled={stato === "invio"}
        className="mt-1 inline-flex min-h-14 items-center justify-center border-2 border-ink bg-ink px-6 font-display text-[20px] uppercase leading-none text-crema">
        {stato === "invio" ? "Invio in corso" : "Richiamatemi"}
      </button>
      <p className="text-[14px] text-ink/70">
        Usiamo il numero solo per risponderti: <Link href="/privacy" className="underline">privacy</Link>.
      </p>
    </form>
  );
}
