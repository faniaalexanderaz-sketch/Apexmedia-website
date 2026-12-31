"use client";

import Link from "next/link";
import { useId, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Campo } from "@/components/ui/Campo";
import { site } from "@/data/site";
import { inviaConRisposta, telefonoValido } from "@/lib/richiesta";
import { track } from "@/lib/track";

type Nome = "nome" | "telefono" | "messaggio";

/** Modulo contatti: nome, telefono e messaggio. Dice "ricevuto" solo quando il gestionale ha risposto. */
export function ContactForm() {
  const uid = useId();
  const [dati, setDati] = useState({ nome: "", telefono: "", messaggio: "" });
  const [trappola, setTrappola] = useState("");
  const [errori, setErrori] = useState<Partial<Record<Nome, string>>>({});
  const [stato, setStato] = useState<"scrivi" | "invio" | "fatto" | "guasto">("scrivi");
  const bloccato = useRef(false);

  const manda = async (e: FormEvent) => {
    e.preventDefault();
    if (bloccato.current) return;
    const v: Partial<Record<Nome, string>> = {};
    if (dati.nome.trim().length < 2) v.nome = "Scrivi il tuo nome.";
    if (!dati.telefono.trim()) v.telefono = "Scrivi il tuo numero: ti rispondiamo lì.";
    else if (!telefonoValido(dati.telefono)) v.telefono = "Controlla il numero: sembra incompleto o contiene lettere.";
    if (dati.messaggio.trim().length < 3) v.messaggio = "Scrivi in due parole di cosa hai bisogno.";
    setErrori(v);
    const primo = (["nome", "telefono", "messaggio"] as const).find((k) => v[k]);
    if (primo) return document.getElementById(`${uid}-${primo}`)?.focus();
    bloccato.current = true;
    setStato("invio");
    const ok = await inviaConRisposta({
      nome: dati.nome.trim(),
      telefono: dati.telefono.trim(),
      attivita: "Dal modulo contatti",
      messaggio: dati.messaggio.trim(),
      sito_web: trappola,
    });
    bloccato.current = false;
    setStato(ok ? "fatto" : "guasto");
    if (ok) track("form_submit", { tipo: "contatti" });
  };

  if (stato === "fatto")
    return (
      <p role="status" className="border-l-[6px] border-verde py-2 pl-5 text-[21px] font-bold leading-snug">
        Messaggio ricevuto. Ti rispondiamo entro 24 ore al {dati.telefono.trim()}.
      </p>
    );

  const campo = (k: Nome) => ({
    id: `${uid}-${k}`,
    name: k,
    value: dati[k],
    required: true,
    errore: errori[k],
    onChange: (e: { target: { value: string } }) => setDati((d) => ({ ...d, [k]: e.target.value })),
  });
  return (
    <form onSubmit={manda} noValidate className="grid gap-5">
      <Campo {...campo("nome")} etichetta="Nome" autoComplete="name" maxLength={80} />
      <Campo {...campo("telefono")} etichetta="Telefono" type="tel" inputMode="tel" autoComplete="tel" maxLength={30} />
      <Campo {...campo("messaggio")} etichetta="Messaggio" righe={2} maxLength={1500} />
      {/* Campo per i robot */}
      <div hidden aria-hidden="true">
        <input name="sito_web" tabIndex={-1} autoComplete="off" value={trappola} onChange={(e) => setTrappola(e.target.value)} />
      </div>
      {stato === "guasto" && (
        <p role="alert" className="border-2 border-rosso px-4 py-3 text-[17px] font-semibold leading-snug">
          Non siamo riusciti a inviare il messaggio. Quello che hai scritto è ancora qui: riprova, oppure chiamaci al {site.whatsappDisplay}.
        </p>
      )}
      <Button type="submit" variant="dark" size="lg" aria-disabled={stato === "invio"}>
        {stato === "invio" ? "Invio in corso" : "Invia il messaggio"}
      </Button>
      <p className="text-[15px] leading-snug text-ink/75">
        Usiamo i dati solo per risponderti. Leggi l&apos;
        <Link href="/privacy" className="underline underline-offset-2">
          informativa sulla privacy
        </Link>
        .
      </p>
    </form>
  );
}
