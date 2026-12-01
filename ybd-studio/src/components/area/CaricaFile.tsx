"use client";

import { useState } from "react";
import { upload } from "@vercel/blob/client";

/** Carica un file su Vercel Blob e mette il link in un campo nascosto del modulo. */
export default function CaricaFile({
  nome,
  etichetta,
  cartella,
  accetta,
  aiuto,
  errore,
}: {
  nome: string;
  etichetta: string;
  cartella: "loghi" | "video";
  accetta: string;
  aiuto?: string;
  errore?: string;
}) {
  const [url, setUrl] = useState("");
  const [stato, setStato] = useState<"" | "carico" | "fatto" | "errore">("");
  const [messaggio, setMessaggio] = useState("");
  const [perc, setPerc] = useState(0);
  const id = `file-${nome}`;

  async function scegli(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setStato("carico");
    setPerc(0);
    try {
      const pulito = file.name.toLowerCase().replace(/[^a-z0-9.]+/g, "-");
      const b = await upload(`${cartella}/${pulito}`, file, {
        access: "public",
        handleUploadUrl: "/api/upload",
        multipart: file.size > 20 * 1024 * 1024,
        onUploadProgress: (p) => setPerc(Math.round(p.percentage)),
      });
      setUrl(b.url);
      setStato("fatto");
      setMessaggio(file.name);
    } catch (err) {
      setStato("errore");
      const m = (err as Error).message || "";
      setMessaggio(
        /token|BLOB/i.test(m)
          ? "Il caricamento file non è ancora attivo. Puoi incollare un link qui sotto."
          : "Caricamento non riuscito. Riprova o incolla un link.",
      );
    }
  }

  return (
    <div>
      <label htmlFor={id} className="font-semibold">
        {etichetta}
      </label>
      {aiuto ? <p className="mt-1 text-[15px] text-fumo">{aiuto}</p> : null}
      <input
        id={id}
        type="file"
        accept={accetta}
        onChange={scegli}
        className="mt-3 block w-full cursor-pointer rounded-2xl border border-dashed border-panna/25 bg-ink-2 p-4 text-[15px] file:mr-4 file:min-h-11 file:cursor-pointer file:rounded-full file:border-0 file:bg-panna file:px-4 file:font-semibold file:text-ink"
      />
      <p className="mt-2 min-h-6 text-[15px]" aria-live="polite">
        {stato === "carico" ? `Carico… ${perc}%` : null}
        {stato === "fatto" ? <span className="text-lime">Caricato: {messaggio}</span> : null}
        {stato === "errore" ? <span className="text-corallo">{messaggio}</span> : null}
      </p>
      <label htmlFor={`${id}-link`} className="sr-only">
        Oppure incolla un link
      </label>
      <input
        id={`${id}-link`}
        name={nome}
        type="url"
        inputMode="url"
        value={url}
        onChange={(e) => setUrl(e.target.value)}
        placeholder="…oppure incolla un link (https://)"
        aria-invalid={!!errore}
        className="mt-1 min-h-12 w-full rounded-2xl border border-panna/15 bg-ink-2 px-4 text-[15px] placeholder:text-fumo/70"
      />
      {errore ? (
        <p role="alert" className="mt-2 text-[15px] font-medium text-corallo">
          {errore}
        </p>
      ) : null}
    </div>
  );
}
