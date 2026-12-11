"use client";
import { useState } from "react";
import { traccia } from "@/lib/track";
import { Link } from "../motion/TransitionLink";

type Tipo = "aziendale" | "concierge" | "cercle";

const SUCCESSO: Record<Tipo, string> = {
  aziendale: "Richiesta ricevuta. Ti rispondiamo entro 24 ore con proposta e preventivo.",
  concierge: "Messaggio ricevuto. Il Concierge ti risponde al più presto, entro un giorno lavorativo.",
  cercle: "Benvenuto in Le Cercle. Riceverai per primo lotti rari e aperture di stagione.",
};

export function LeadForm({ tipo, interesse, compatto = false }: { tipo: Tipo; interesse?: string; compatto?: boolean }) {
  const [stato, setStato] = useState<"pronto" | "invio" | "ok" | "errore">("pronto");

  async function invia(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const dati = Object.fromEntries(new FormData(e.currentTarget).entries());
    setStato("invio");
    try {
      const r = await fetch("/api/lead", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ tipo, interesse, ...dati }) });
      if (!r.ok) throw new Error(String(r.status));
      setStato("ok");
      const n = Number(dati.cofanetti || 0);
      const budget = Number(String(dati.budget || "0").split("-")[0]);
      traccia("generate_lead", { tipoLead: tipo, email: typeof dati.email === "string" ? dati.email : undefined, valore: n && budget ? n * budget : undefined });
    } catch {
      setStato("errore");
    }
  }

  if (stato === "ok") {
    return (
      <div role="status" className="rounded-xl border border-filetto bg-noir/50 p-5">
        <p className="titolo text-2xl text-perla">Grazie.</p>
        <p className="mt-2 text-[15px] text-avorio/85">{SUCCESSO[tipo]}</p>
      </div>
    );
  }

  const honeypot = (
    <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
      <label>
        Sito web <input type="text" name="sito" tabIndex={-1} autoComplete="off" />
      </label>
    </div>
  );

  if (tipo === "cercle") {
    return (
      <form onSubmit={invia} className="relative">
        {honeypot}
        <div className="flex flex-col gap-3 sm:flex-row">
          <label className="sr-only" htmlFor="cercle-email">
            Email
          </label>
          <input id="cercle-email" name="email" type="email" required autoComplete="email" placeholder="La tua email" className="campo flex-1" />
          <button type="submit" className="cta cta-oro" disabled={stato === "invio"} data-magnetico="0.2">
            {stato === "invio" ? "Invio…" : "Entra in Le Cercle"}
          </button>
        </div>
        <label className="mt-3 flex items-start gap-3 text-[13px] text-fumo">
          <input type="checkbox" name="consenso" value="si" required className="mt-0.5 h-4 w-4 accent-[#c9a24b]" />
          <span>
            Acconsento a ricevere comunicazioni su lotti rari e prenotazioni stagionali. Niente sconti, niente spam. Puoi uscire quando vuoi.{" "}
            <Link href="/legale/privacy" className="underline underline-offset-2">
              Privacy
            </Link>
          </span>
        </label>
        {stato === "errore" ? <p className="mt-2 text-sm text-[#f2a38f]">Invio non riuscito. Riprova o scrivici a concierge@aurumnoir.it.</p> : null}
      </form>
    );
  }

  if (tipo === "concierge") {
    return (
      <form onSubmit={invia} className="relative space-y-3">
        {honeypot}
        <div>
          <label className="etichetta-campo" htmlFor={`c-nome-${interesse ?? "g"}`}>Nome</label>
          <input id={`c-nome-${interesse ?? "g"}`} name="nome" required autoComplete="name" className="campo" />
        </div>
        <div>
          <label className="etichetta-campo" htmlFor={`c-contatto-${interesse ?? "g"}`}>Email o telefono</label>
          <input id={`c-contatto-${interesse ?? "g"}`} name="contatto" required autoComplete="email" className="campo" />
        </div>
        <div>
          <label className="etichetta-campo" htmlFor={`c-msg-${interesse ?? "g"}`}>Cosa cerchi</label>
          <textarea id={`c-msg-${interesse ?? "g"}`} name="messaggio" rows={compatto ? 2 : 3} required className="campo resize-none" placeholder={interesse ? "Quantità, data, occasione…" : "Un lotto raro, un grande formato, un evento…"} />
        </div>
        <button type="submit" className="cta cta-linea cta-piena" disabled={stato === "invio"}>
          {stato === "invio" ? "Invio…" : "Invia al Concierge"}
        </button>
        {stato === "errore" ? <p className="text-sm text-[#f2a38f]">Invio non riuscito. Riprova o usa WhatsApp.</p> : null}
      </form>
    );
  }

  return (
    <form onSubmit={invia} className="relative grid gap-4 sm:grid-cols-2">
      {honeypot}
      <div>
        <label className="etichetta-campo" htmlFor="b-nome">Nome e cognome</label>
        <input id="b-nome" name="nome" required autoComplete="name" className="campo" />
      </div>
      <div>
        <label className="etichetta-campo" htmlFor="b-azienda">Azienda</label>
        <input id="b-azienda" name="azienda" required autoComplete="organization" className="campo" />
      </div>
      <div className="sm:col-span-2">
        <label className="etichetta-campo" htmlFor="b-email">Email di lavoro</label>
        <input id="b-email" name="email" type="email" required autoComplete="email" className="campo" />
      </div>
      <div>
        <label className="etichetta-campo" htmlFor="b-cofanetti">Numero di cofanetti</label>
        <input id="b-cofanetti" name="cofanetti" type="number" min={1} inputMode="numeric" required placeholder="Es. 40" className="campo" />
      </div>
      <div>
        <label className="etichetta-campo" htmlFor="b-budget">Budget a cofanetto</label>
        <select id="b-budget" name="budget" required className="campo" defaultValue="">
          <option value="" disabled>
            Scegli
          </option>
          <option value="100-250">100–250 €</option>
          <option value="250-500">250–500 €</option>
          <option value="500-1000">500–1.000 €</option>
          <option value="1000-">Oltre 1.000 €</option>
        </select>
      </div>
      <div className="sm:col-span-2">
        <label className="etichetta-campo" htmlFor="b-data">Data di consegna desiderata</label>
        <input id="b-data" name="data" type="date" required className="campo [color-scheme:dark]" />
      </div>
      <div className="sm:col-span-2">
        <button type="submit" className="cta cta-oro cta-piena" disabled={stato === "invio"} data-magnetico="0.12">
          {stato === "invio" ? "Invio…" : "Richiedi la proposta"}
        </button>
        <p className="mt-3 text-center text-[13px] text-fumo">
          Risposta entro 24 ore con proposta e preventivo. Fattura intestata all&apos;azienda.{" "}
          <Link href="/legale/privacy" className="underline underline-offset-2">
            Privacy
          </Link>
        </p>
        {stato === "errore" ? <p className="mt-2 text-center text-sm text-[#f2a38f]">Invio non riuscito. Riprova o scrivici a concierge@aurumnoir.it.</p> : null}
      </div>
    </form>
  );
}
