"use client";

import Link from "next/link";
import { useId, useState, type FormEvent } from "react";
import { inviaConRisposta, telefonoValido } from "@/lib/richiesta";
import { track } from "@/lib/track";
import { site } from "@/data/site";
import { Button } from "@/components/ui/Button";
import { Campo } from "@/components/ui/Campo";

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
      <p role="status" className="border-l-[6px] border-verde py-1 pl-4 text-[18px] font-bold leading-snug">
        Fatto, {nome.trim().split(" ")[0]}. Ti richiamiamo noi al {telefono.trim()} entro 24 ore.
      </p>
    );

  return (
    <form onSubmit={invia} noValidate className="grid gap-4">
      <Campo id={`${uid}-nome`} etichetta="Il tuo nome" value={nome} onChange={(e) => setNome(e.target.value)} maxLength={80} autoComplete="name" required errore={errore?.campo === "nome" ? errore.testo : undefined} />
      <Campo id={`${uid}-telefono`} etichetta="Il tuo numero di telefono" type="tel" inputMode="tel" value={telefono} onChange={(e) => setTelefono(e.target.value)} maxLength={30} autoComplete="tel" required errore={errore?.campo === "telefono" ? errore.testo : undefined} />
      {/* Campo per i robot */}
      <div hidden aria-hidden="true">
        <input name="sito_web" tabIndex={-1} autoComplete="off" value={trappola} onChange={(e) => setTrappola(e.target.value)} />
      </div>
      {errore && !errore.campo && (
        <p role="alert" className="font-semibold text-rosso">
          {errore.testo}
        </p>
      )}
      <Button type="submit" variant="secondary" size="lg" aria-disabled={stato === "invio"}>
        {stato === "invio" ? "Invio in corso" : "Richiamatemi"}
      </Button>
      <p className="text-[15px] text-ink/75">
        Usiamo il numero solo per risponderti: <Link href="/privacy" className="underline">privacy</Link>.
      </p>
    </form>
  );
}
